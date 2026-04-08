import { useState, useEffect, useRef, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import {
  fetchPassages as apiFetchPassages,
  startSession as apiStartSession,
  finishReading as apiFinishReading,
  submitQuiz as apiSubmitQuiz,
  submitVoiceResult as apiSubmitVoice,
  generatePassage as apiGeneratePassage,
  createCustomPassage as apiCreateCustom,
} from '../hooks/useApi';
import { getSpeedLabel, formatTime } from '../utils/speedLabel';

// Memoized voice word display — prevents re-render storm (Phase 3)
const VoiceWords = memo(function VoiceWords({ text, wordIndex }) {
  const words = useMemo(() => text.split(/\s+/), [text]);
  return (
    <p className="passage-text voice-text">
      {words.map((word, i) => (
        <span key={i} className={'voice-word' + (i < wordIndex ? ' spoken' : i === wordIndex ? ' current' : '')}>
          {word}{' '}
        </span>
      ))}
    </p>
  );
});

const diffColors = { Easy: '#22c55e', Medium: '#eab308', Hard: '#ef4444' };

export default function Test() {
  const [phase, setPhase] = useState('select');
  const [passages, setPassages] = useState([]);
  const [lengthFilter, setLengthFilter] = useState('short');
  const [error, setError] = useState(null);

  const [sessionId, setSessionId] = useState(null);
  const [passage, setPassage] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const [readingWpm, setReadingWpm] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // Voice state
  const [transcript, setTranscript] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const isActiveRef = useRef(false);

  const [result, setResult] = useState(null);

  // RSVP Speed Trainer state
  const [rsvpSpeed, setRsvpSpeed] = useState(200); // target WPM
  const [rsvpWordIdx, setRsvpWordIdx] = useState(0);
  const [rsvpRunning, setRsvpRunning] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const rsvpIntervalRef = useRef(null);
  const rsvpWordsRef = useRef([]);

  // Share state
  const [shareText, setShareText] = useState('');

  // Custom passage modal
  const [showCustom, setShowCustom] = useState(false);
  const [customTab, setCustomTab] = useState('generate'); // 'generate' | 'paste'
  const [customTitle, setCustomTitle] = useState('');
  const [customText, setCustomText] = useState('');
  const [customDifficulty, setCustomDifficulty] = useState('Medium');
  const [customLength, setCustomLength] = useState('short');
  const [customLoading, setCustomLoading] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState(null);

  // Load passages with length filter
  useEffect(() => {
    apiFetchPassages(lengthFilter)
      .then(data => setPassages(Array.isArray(data) ? data : []))
      .catch(() => setPassages([]));
  }, [lengthFilter]);

  // Timer
  useEffect(() => {
    if (phase === 'reading' || phase === 'voice') {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setTimer(Date.now() - startTimeRef.current);
      }, 100);
      return () => clearInterval(timerRef.current);
    }
  }, [phase]);

  // Cleanup mic + timer on unmount (navigation away)
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      restartCountRef.current++;
      clearTimeout(wordIndexTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (_) { /* */ }
        recognitionRef.current = null;
      }
      clearInterval(timerRef.current);
    };
  }, []);

  const voiceSupported = typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  // ─── SPEECH RECOGNITION ENGINE (Google-mic level) ───
  //
  // How Google's mic works:
  //   1. One continuous session with interimResults
  //   2. Accumulate ALL final results from event.results (they are cumulative)
  //   3. On auto-end (Chrome ~60s), save finals, create FRESH instance, restart
  //   4. Never reuse a stopped instance
  //   5. Use REFS for all accumulated text (avoids stale closures)
  //
  // Our refs:
  //   allFinalsRef  → every finalized word across ALL sessions (survives restarts)
  //   sessionFinalsRef → finalized text from CURRENT session only
  //   restartCountRef → tracks restarts to avoid race conditions

  const allFinalsRef = useRef('');
  const sessionFinalsRef = useRef('');
  const restartCountRef = useRef(0);
  const wordIndexTimerRef = useRef(null);

  function spawnRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.maxAlternatives = 1;

    rec.onstart = () => setIsListening(true);

    rec.onresult = (event) => {
      // Rebuild session finals from ALL results (event.results is cumulative per session)
      let finals = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finals += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      // Store session finals in ref (accessible from onend)
      sessionFinalsRef.current = finals;

      // Build full display text
      const fullText = allFinalsRef.current + finals + interim;
      setTranscript(fullText);

      // Debounced word index update (avoids re-render storm)
      clearTimeout(wordIndexTimerRef.current);
      wordIndexTimerRef.current = setTimeout(() => {
        setWordIndex(fullText.trim().split(/\s+/).filter(Boolean).length);
      }, 150);
    };

    rec.onend = () => {
      // Flush: save this session's finals into the all-sessions accumulator
      if (sessionFinalsRef.current) {
        allFinalsRef.current += sessionFinalsRef.current;
        sessionFinalsRef.current = '';
      }

      // Update display (remove stale interim)
      setTranscript(allFinalsRef.current);
      const wc = allFinalsRef.current.trim().split(/\s+/).filter(Boolean).length;
      setWordIndex(wc);

      // Auto-restart if still active
      if (isActiveRef.current) {
        const myRestart = ++restartCountRef.current;
        setTimeout(() => {
          // Guard: only restart if we're still the latest restart attempt
          if (isActiveRef.current && restartCountRef.current === myRestart) {
            const fresh = spawnRecognition();
            if (fresh) {
              recognitionRef.current = fresh;
              try { fresh.start(); } catch (_) { setIsListening(false); }
            }
          }
        }, 50);
      } else {
        setIsListening(false);
      }
    };

    rec.onerror = (event) => {
      const fatal = ['not-allowed', 'service-not-allowed'];
      if (fatal.includes(event.error)) {
        setError('Microphone access denied. Allow mic permission and try again.');
        isActiveRef.current = false;
        setIsListening(false);
      }
      // non-fatal (no-speech, network, aborted) → onend handles restart
    };

    return rec;
  }

  function startVoiceRecognition() {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (_) { /* */ }
    }

    // Reset all accumulators
    allFinalsRef.current = '';
    sessionFinalsRef.current = '';
    restartCountRef.current = 0;
    isActiveRef.current = true;

    const rec = spawnRecognition();
    if (!rec) {
      setError('Speech recognition not supported. Use Chrome or Edge.');
      return;
    }
    recognitionRef.current = rec;
    try { rec.start(); } catch (_) {
      setError('Could not start microphone. Please refresh and try again.');
    }
  }

  function stopVoiceRecognition() {
    isActiveRef.current = false;
    restartCountRef.current++;
    setIsListening(false);
    clearTimeout(wordIndexTimerRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) { /* */ }
      recognitionRef.current = null;
    }
  }

  // ─── HANDLERS ───

  function selectPassage(id) {
    setSelectedId(id);
    setError(null);
    setPhase('mode');
  }

  async function startSilent() {
    setError(null);
    try {
      const data = await apiStartSession(selectedId);
      setSessionId(data.sessionId);
      setPassage(data.passage);
      setPhase('reading');
    } catch (e) {
      setError(e.message);
    }
  }

  async function startVoice() {
    setError(null);
    try {
      const data = await apiStartSession(selectedId);
      setSessionId(data.sessionId);
      setPassage(data.passage);
      setTranscript('');
      setWordIndex(0);
      allFinalsRef.current = '';
      sessionFinalsRef.current = '';
      setPhase('voice');
      setTimeout(() => startVoiceRecognition(), 300);
    } catch (e) {
      setError(e.message);
    }
  }



  async function submitQuizAnswers() {
    setError(null);
    try {
      const data = await apiSubmitQuiz(sessionId, answers);
      setResult(data);
      setPhase('result');
    } catch (e) {
      setError(e.message);
    }
  }

  async function finishVoiceReading() {
    clearInterval(timerRef.current);
    const elapsed = Date.now() - startTimeRef.current;
    setError(null);

    // Stop recognition and wait for onend to flush finals
    isActiveRef.current = false;
    restartCountRef.current++;
    setIsListening(false);
    clearTimeout(wordIndexTimerRef.current);

    const waitForEnd = new Promise((resolve) => {
      const rec = recognitionRef.current;
      if (!rec) { resolve(); return; }

      const origOnEnd = rec.onend;
      rec.onend = function () {
        if (origOnEnd) origOnEnd.call(rec);
        resolve();
      };
      try { rec.stop(); } catch (_) { resolve(); }
      setTimeout(resolve, 2000); // safety fallback
    });

    await waitForEnd;
    recognitionRef.current = null;

    // Collect everything: all previous finals + current session finals
    const finalText = (allFinalsRef.current + sessionFinalsRef.current).trim() || transcript || '';

    try {
      const data = await apiSubmitVoice(passage.id, elapsed, finalText);
      setResult(data);
      setPhase('result');
    } catch (e) {
      setError(e.message);
    }
  }

  function restart() {
    stopVoiceRecognition();
    clearInterval(timerRef.current);
    clearInterval(rsvpIntervalRef.current);
    setPhase('select');
    setSelectedId(null);
    setSessionId(null);
    setPassage(null);
    setReadingWpm(0);
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setTimer(0);
    setError(null);
    setTranscript('');
    setWordIndex(0);
    allFinalsRef.current = '';
    sessionFinalsRef.current = '';
    setRsvpWordIdx(0);
    setRsvpRunning(false);
    setRsvpDone(false);
    setShareText('');
  }

  // ─── RSVP SPEED TRAINER ───

  async function startRsvp() {
    setError(null);
    try {
      const data = await apiStartSession(selectedId);
      setSessionId(data.sessionId);
      setPassage(data.passage);
      rsvpWordsRef.current = data.passage.text.split(/\s+/);
      setRsvpWordIdx(0);
      setRsvpRunning(false);
      setRsvpDone(false);
      setPhase('rsvp');
    } catch (e) {
      setError(e.message);
    }
  }

  function toggleRsvp() {
    if (rsvpDone) return;
    if (rsvpRunning) {
      clearInterval(rsvpIntervalRef.current);
      setRsvpRunning(false);
    } else {
      const msPerWord = 60000 / rsvpSpeed;
      setRsvpRunning(true);
      rsvpIntervalRef.current = setInterval(() => {
        setRsvpWordIdx(prev => {
          const next = prev + 1;
          if (next >= rsvpWordsRef.current.length) {
            clearInterval(rsvpIntervalRef.current);
            setRsvpRunning(false);
            setRsvpDone(true);
            return prev;
          }
          return next;
        });
      }, msPerWord);
    }
  }

  function resetRsvp() {
    clearInterval(rsvpIntervalRef.current);
    setRsvpWordIdx(0);
    setRsvpRunning(false);
    setRsvpDone(false);
  }

  // Cleanup RSVP on unmount
  useEffect(() => {
    return () => clearInterval(rsvpIntervalRef.current);
  }, []);

  // ─── KEYBOARD SHORTCUTS ───

  useEffect(() => {
    function handleKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (phase === 'reading') finishSilentReadingAndScore();
        else if (phase === 'voice') finishVoiceReading();
        else if (phase === 'rsvp') toggleRsvp();
      }
      if (e.key === 'Escape') {
        if (phase === 'mode' || phase === 'rsvp-setup') restart();
        else if (phase === 'rsvp' && !rsvpRunning) restart();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, rsvpRunning]);

  // ─── SHARE RESULTS ───

  function shareResults() {
    if (!result) return;
    const score = result.mode === 'voice' ? result.accuracy : result.comprehensionScore;
    const text = [
      '⚡ Velocity Speed Reading Results',
      '',
      '📖 ' + (result.passageTitle || 'Custom Passage'),
      '🚀 ' + (result.wpm || 0) + ' WPM — ' + getSpeedLabel(result.wpm || 0).label,
      score != null ? ('✅ ' + score + '% ' + (result.mode === 'voice' ? 'accuracy' : 'comprehension')) : '',
      '⏱ ' + formatTime(result.readingTimeMs || 0),
      '',
      'Test your reading speed at Velocity!'
    ].filter(Boolean).join('\n');

    setShareText(text);
    if (navigator.share) {
      navigator.share({ title: 'My Velocity Score', text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => setShareText('Copied!')).catch(() => {});
    }
  }

  // ─── READING TIPS ───

  function getReadingTip(wpm) {
    if (wpm <= 100) return { tip: 'Try following words with your finger or a pointer. This guides your eyes and prevents re-reading.', icon: '👆' };
    if (wpm <= 200) return { tip: 'Practice chunking — read groups of 3-4 words at a time instead of word by word.', icon: '📦' };
    if (wpm <= 300) return { tip: 'Reduce subvocalization (saying words in your head). Try humming while reading to break the habit.', icon: '🧠' };
    return { tip: 'Excellent speed! Try expanding your peripheral vision to capture more words per fixation.', icon: '🏆' };
  }

  // ─── CUSTOM PASSAGE ───

  async function handleGeneratePassage() {
    if (!customTitle.trim()) {
      setError('Please enter a topic or title to generate a passage.');
      return;
    }
    setCustomLoading(true);
    setError(null);
    setGeneratedPreview(null);
    try {
      const data = await apiGeneratePassage(customTitle.trim(), customDifficulty, customLength);
      setSelectedId(data.id);
      setGeneratedPreview(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setCustomLoading(false);
    }
  }

  function startGeneratedTest() {
    setShowCustom(false);
    setGeneratedPreview(null);
    resetCustomForm();
    setPhase('mode');
  }

  async function submitPastedPassage() {
    if (!customText.trim() || customText.trim().split(/\s+/).length < 10) {
      setError('Please enter at least 10 words for your passage.');
      return;
    }
    setCustomLoading(true);
    setError(null);
    try {
      const data = await apiCreateCustom(
        customTitle.trim() || 'Custom Passage',
        customText.trim(),
        customDifficulty
      );
      setSelectedId(data.id);
      setShowCustom(false);
      resetCustomForm();
      setPhase('mode');
    } catch (e) {
      setError(e.message);
    } finally {
      setCustomLoading(false);
    }
  }

  function resetCustomForm() {
    setCustomTitle('');
    setCustomText('');
    setCustomDifficulty('Medium');
    setCustomLength('short');
    setGeneratedPreview(null);
    setCustomTab('generate');
  }

  function closeCustomModal() {
    setShowCustom(false);
    setGeneratedPreview(null);
  }

  // Modal: Escape key + body scroll lock (Phase 2 accessibility)
  useEffect(() => {
    if (!showCustom) return;
    const handleKey = (e) => { if (e.key === 'Escape') closeCustomModal(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [showCustom]);

  // For silent reading — handles both quiz and no-quiz (custom) passages
  async function finishSilentReadingAndScore() {
    clearInterval(timerRef.current);
    setError(null);
    try {
      const data = await apiFinishReading(sessionId);

      if (data.questions && data.questions.length > 0) {
        setReadingWpm(data.wpm);
        setQuestions(data.questions);
        setAnswers({});
        setPhase('quiz');
      } else {
        // No quiz (custom passage) — show result directly, no fake score
        const elapsed = data.readingTimeMs || (Date.now() - startTimeRef.current);
        setResult({
          mode: 'silent',
          passageTitle: passage.title,
          wordCount: passage.wordCount,
          readingTimeMs: elapsed,
          wpm: data.wpm,
          adjustedWpm: data.wpm,
          comprehensionScore: null, // FIX D4: no fake 100%
          correctCount: 0,
          totalQuestions: 0,
          questionResults: [],
          category: passage.category || 'Custom',
          difficulty: passage.difficulty || 'Medium',
        });
        setPhase('result');
      }
    } catch (e) {
      setError(e.message);
    }
  }

  // ─── RENDER ───

  return (
    <div className="test-page">
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="error-close" onClick={() => setError(null)}>x</button>
        </div>
      )}

      {/* ── SELECT PASSAGE ── */}
      {phase === 'select' && (
        <div className="phase-select">
          <h1 className="page-title">Choose a Passage</h1>
          <p className="page-subtitle">Select the length and pick a text to begin</p>

          {/* Length Filter */}
          <div className="length-filter">
            {['short', 'medium', 'long'].map(len => (
              <button
                key={len}
                className={'length-btn' + (lengthFilter === len ? ' active' : '')}
                onClick={() => setLengthFilter(len)}
              >
                <span className="length-label">{len.charAt(0).toUpperCase() + len.slice(1)}</span>
                <span className="length-info">
                  {len === 'short' ? '~60 words' : len === 'medium' ? '~120 words' : '~200+ words'}
                </span>
              </button>
            ))}
          </div>

          {passages.length === 0 && <p className="loading-text">Loading passages...</p>}
          <div className="passages-grid">
            {/* Custom Passage Card */}
            <motion.div
              className="passage-card custom-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              onClick={() => setShowCustom(true)}
            >
              <div className="custom-card-icon">🔍</div>
              <h3 className="passage-title">Custom Passage</h3>
              <p className="custom-card-desc">Paste or type your own text and choose a difficulty level</p>
              <div className="passage-card-cta">Create Your Own</div>
            </motion.div>

            {passages.map((p, i) => (
              <motion.div
                key={p.id}
                className="passage-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (i + 1) * 0.08 }}
                whileHover={{ y: -4 }}
                onClick={() => selectPassage(p.id)}
              >
                <div className="passage-card-header">
                  <span className="passage-category">{p.category}</span>
                  <span className="passage-difficulty" style={{ color: diffColors[p.difficulty] }}>{p.difficulty}</span>
                </div>
                <h3 className="passage-title">{p.title}</h3>
                <div className="passage-meta">
                  <span>{p.wordCount} words</span>
                  <span>~{Math.max(1, Math.ceil(p.wordCount / 238))} min</span>
                </div>
                <div className="passage-card-cta">Start Reading</div>
              </motion.div>
            ))}
          </div>

          {/* Custom Passage Modal */}
          {showCustom && (
            <div className="modal-overlay" onClick={closeCustomModal}>
              <div className="modal" role="dialog" aria-modal="true" aria-label="Custom Passage" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>Custom Passage</h2>
                  <button className="modal-close" onClick={closeCustomModal}>x</button>
                </div>

                {/* Tabs */}
                <div className="modal-tabs">
                  <button
                    className={'modal-tab' + (customTab === 'generate' ? ' active' : '')}
                    onClick={() => { setCustomTab('generate'); setGeneratedPreview(null); }}
                  >
                    Generate
                  </button>
                  <button
                    className={'modal-tab' + (customTab === 'paste' ? ' active' : '')}
                    onClick={() => { setCustomTab('paste'); setGeneratedPreview(null); }}
                  >
                    Paste Own
                  </button>
                </div>

                {/* GENERATE TAB */}
                {customTab === 'generate' && !generatedPreview && (
                  <div className="modal-body">
                    <label className="form-label">Topic / Title</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder='e.g. "Black Holes", "History of Rome", "Machine Learning"...'
                      value={customTitle}
                      onChange={e => setCustomTitle(e.target.value)}
                    />

                    <label className="form-label">Passage Length</label>
                    <div className="difficulty-selector">
                      {[['short', '~60 words'], ['medium', '~120 words'], ['long', '~200+ words']].map(([val, hint]) => (
                        <button
                          key={val}
                          className={'diff-btn len-btn' + (customLength === val ? ' active' : '')}
                          style={customLength === val ? { borderColor: 'var(--accent)', color: 'var(--accent-light)' } : {}}
                          onClick={() => setCustomLength(val)}
                        >
                          <span>{val.charAt(0).toUpperCase() + val.slice(1)}</span>
                          <small>{hint}</small>
                        </button>
                      ))}
                    </div>

                    <label className="form-label">Difficulty Level</label>
                    <div className="difficulty-selector">
                      {['Easy', 'Medium', 'Hard'].map(d => (
                        <button
                          key={d}
                          className={'diff-btn' + (customDifficulty === d ? ' active' : '')}
                          style={customDifficulty === d ? { borderColor: diffColors[d], color: diffColors[d] } : {}}
                          onClick={() => setCustomDifficulty(d)}
                        >
                          {d}
                        </button>
                      ))}
                    </div>

                    <div className="modal-footer">
                      <button className="btn btn-outline" onClick={closeCustomModal}>Cancel</button>
                      <button
                        className="btn btn-primary"
                        onClick={handleGeneratePassage}
                        disabled={customLoading || !customTitle.trim()}
                      >
                        {customLoading ? 'Generating...' : 'Generate Passage'}
                      </button>
                    </div>
                  </div>
                )}

                {/* GENERATE PREVIEW */}
                {customTab === 'generate' && generatedPreview && (
                  <div className="modal-body">
                    <div className="gen-preview">
                      <div className="gen-preview-header">
                        <h3>{generatedPreview.title}</h3>
                        <div className="gen-preview-meta">
                          <span className="passage-category">{generatedPreview.category}</span>
                          <span>{generatedPreview.wordCount} words</span>
                        </div>
                      </div>
                      <p className="gen-preview-text">{generatedPreview.preview}</p>
                    </div>
                    <div className="modal-footer">
                      <button className="btn btn-outline" onClick={() => setGeneratedPreview(null)}>
                        Regenerate
                      </button>
                      <button className="btn btn-primary" onClick={startGeneratedTest}>
                        Start Test
                      </button>
                    </div>
                  </div>
                )}

                {/* PASTE OWN TAB */}
                {customTab === 'paste' && (
                  <div className="modal-body">
                    <label className="form-label">
                      Title <span className="optional">(optional)</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="My Custom Passage"
                      value={customTitle}
                      onChange={e => setCustomTitle(e.target.value)}
                    />

                    <label className="form-label">Passage Text</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Paste or type your passage here (minimum 10 words)..."
                      rows={7}
                      value={customText}
                      onChange={e => setCustomText(e.target.value)}
                    />
                    <div className="form-hint">
                      {customText.trim()
                        ? customText.trim().split(/\s+/).filter(Boolean).length + ' words'
                        : 'Minimum 10 words'}
                    </div>

                    <label className="form-label">Difficulty Level</label>
                    <div className="difficulty-selector">
                      {['Easy', 'Medium', 'Hard'].map(d => (
                        <button
                          key={d}
                          className={'diff-btn' + (customDifficulty === d ? ' active' : '')}
                          style={customDifficulty === d ? { borderColor: diffColors[d], color: diffColors[d] } : {}}
                          onClick={() => setCustomDifficulty(d)}
                        >
                          {d}
                        </button>
                      ))}
                    </div>

                    <div className="modal-footer">
                      <button className="btn btn-outline" onClick={closeCustomModal}>Cancel</button>
                      <button
                        className="btn btn-primary"
                        onClick={submitPastedPassage}
                        disabled={customLoading || customText.trim().split(/\s+/).filter(Boolean).length < 10}
                      >
                        {customLoading ? 'Creating...' : 'Start Test'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MODE SELECT ── */}
      {phase === 'mode' && (
        <div className="phase-mode">
          <h1 className="page-title">Choose Your Mode</h1>
          <p className="page-subtitle">How would you like to take the test?</p>
          <div className="mode-grid three-col">
            <motion.div className="mode-card" whileHover={{ y: -4 }} onClick={startSilent}>
              <div className="mode-emoji">👁️</div>
              <h3>Silent Reading</h3>
              <p>Read silently, then answer comprehension questions.</p>
              <ul className="mode-features">
                <li>Read at your own pace</li>
                <li>WPM from reading time</li>
                <li>Comprehension quiz after</li>
              </ul>
              <div className="mode-cta">Start Silent Reading</div>
            </motion.div>

            <motion.div
              className={'mode-card' + (voiceSupported ? '' : ' disabled')}
              whileHover={voiceSupported ? { y: -4 } : {}}
              onClick={voiceSupported ? startVoice : undefined}
            >
              <div className="mode-emoji">🎤</div>
              <h3>Voice Reading</h3>
              <p>Read aloud into your mic. We measure speed and accuracy.</p>
              <ul className="mode-features">
                <li>Read aloud into mic</li>
                <li>Real-time word tracking</li>
                <li>Pronunciation accuracy</li>
              </ul>
              {!voiceSupported && (
                <div className="mode-unsupported">Use Chrome or Edge for voice mode.</div>
              )}
              <div className="mode-cta">{voiceSupported ? 'Start Voice Reading' : 'Not Available'}</div>
            </motion.div>

            <motion.div className="mode-card" whileHover={{ y: -4 }} onClick={() => setPhase('rsvp-setup')}>
              <div className="mode-emoji">⚡</div>
              <h3>Speed Trainer</h3>
              <p>Words flash one at a time. Train your brain to read faster.</p>
              <ul className="mode-features">
                <li>Adjustable WPM speed</li>
                <li>RSVP technique</li>
                <li>Build reading speed</li>
              </ul>
              <div className="mode-cta">Start Training</div>
            </motion.div>
          </div>
          <button className="btn btn-outline" onClick={restart} style={{ marginTop: '20px' }}>Back</button>
        </div>
      )}

      {/* ── SILENT READING ── */}
      {phase === 'reading' && passage && (
        <div className="phase-reading">
          <div className="reading-header">
            <div className="reading-info">
              <h2>{passage.title}</h2>
              <span className="reading-meta">{passage.category} - {passage.wordCount} words</span>
            </div>
            <div className="reading-timer">
              <span className="timer-value">{formatTime(timer)}</span>
            </div>
          </div>
          <div className="reading-content">
            <p className="passage-text">{passage.text}</p>
          </div>
          <div className="reading-actions">
            <p className="reading-hint">Click when you've finished reading</p>
            <button className="btn btn-primary btn-lg" onClick={finishSilentReadingAndScore}>
              I'm Done Reading
            </button>
          </div>
        </div>
      )}

      {/* ── VOICE READING ── */}
      {phase === 'voice' && passage && (
        <div className="phase-voice">
          <div className="reading-header">
            <div className="reading-info">
              <h2>{passage.title}</h2>
              <span className="reading-meta">
                <span className={'mic-dot' + (isListening ? ' active' : '')}></span>
                {isListening ? ' Listening...' : ' Starting mic...'} - {passage.wordCount} words
              </span>
            </div>
            <div className="reading-timer">
              <span className="timer-value">{formatTime(timer)}</span>
            </div>
          </div>

          {/* Voice Status Bar */}
          <div className="voice-status">
            <div className={'mic-indicator' + (isListening ? ' active' : '')}>
              <span className="mic-icon-big">{isListening ? '🟢' : '🔴'}</span>
              <span>{isListening ? 'Microphone Active — Read Aloud Now' : 'Starting microphone...'}</span>
            </div>
            <div className="voice-progress">
              <div className="voice-progress-bar">
                <div
                  className="voice-progress-fill"
                  style={{ width: Math.min((wordIndex / Math.max(passage.wordCount, 1)) * 100, 100) + '%' }}
                />
              </div>
              <span className="voice-progress-text">{wordIndex} / {passage.wordCount} words spoken</span>
            </div>
          </div>

          {/* Live Transcript Preview */}
          {transcript && (
            <div className="transcript-preview">
              <strong>What we heard:</strong>
              <p>{transcript.slice(-200)}{transcript.length > 200 ? '...' : ''}</p>
            </div>
          )}

          {/* Passage Text with Highlighting */}
          <div className="reading-content voice-content">
            <VoiceWords text={passage.text} wordIndex={wordIndex} />
          </div>

          <div className="reading-actions">
            <p className="reading-hint">Click when you've finished reading aloud</p>
            <button className="btn btn-primary btn-lg" onClick={finishVoiceReading}>
              I'm Done Speaking
            </button>
          </div>
        </div>
      )}

      {/* ── QUIZ ── */}
      {phase === 'quiz' && (
        <div className="phase-quiz">
          <h1 className="page-title">Comprehension Check</h1>
          <p className="page-subtitle">
            You read at <strong>{readingWpm} WPM</strong> - Now answer these questions
          </p>
          <div className="quiz-questions">
            {questions.map((q, qi) => (
              <div key={q.id} className="quiz-question">
                <h3 className="question-text">
                  <span className="question-number">Q{qi + 1}</span>
                  {q.question}
                </h3>
                <div className="question-options">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      className={'option-btn' + (answers[q.id] === oi ? ' selected' : '')}
                      onClick={() => setAnswers(prev => ({ ...prev, [q.id]: oi }))}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + oi)}</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              className="btn btn-primary btn-lg"
              disabled={Object.keys(answers).length < questions.length}
              onClick={submitQuizAnswers}
            >
              Submit Answers
            </button>
          </div>
        </div>
      )}

      {/* ── RSVP SETUP ── */}
      {phase === 'rsvp-setup' && (
        <div className="phase-mode">
          <h1 className="page-title">Speed Trainer Setup</h1>
          <p className="page-subtitle">Set your target reading speed, then watch words flash one at a time</p>
          <div className="rsvp-setup-card">
            <label className="form-label">Target Speed</label>
            <div className="rsvp-speed-control">
              <button className="speed-btn" onClick={() => setRsvpSpeed(s => Math.max(50, s - 25))}>-</button>
              <div className="speed-display">
                <span className="speed-number">{rsvpSpeed}</span>
                <span className="speed-unit">WPM</span>
              </div>
              <button className="speed-btn" onClick={() => setRsvpSpeed(s => Math.min(800, s + 25))}>+</button>
            </div>
            <div className="rsvp-speed-presets">
              {[100, 200, 300, 400, 500].map(s => (
                <button key={s} className={'preset-btn' + (rsvpSpeed === s ? ' active' : '')} onClick={() => setRsvpSpeed(s)}>
                  {s}
                </button>
              ))}
            </div>
            <p className="rsvp-hint">
              {rsvpSpeed <= 150 ? 'Beginner — comfortable learning pace' :
               rsvpSpeed <= 250 ? 'Average — typical reading speed' :
               rsvpSpeed <= 350 ? 'Fast — challenge yourself' :
               'Elite — speed reading territory'}
            </p>
            <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '16px' }} onClick={startRsvp}>
              Start Training
            </button>
          </div>
          <button className="btn btn-outline" onClick={() => setPhase('mode')} style={{ marginTop: '16px' }}>Back</button>
        </div>
      )}

      {/* ── RSVP RUNNING ── */}
      {phase === 'rsvp' && passage && (
        <div className="phase-rsvp">
          <div className="rsvp-header">
            <span className="rsvp-meta">{passage.title} — {rsvpSpeed} WPM</span>
            <span className="rsvp-counter">{rsvpWordIdx + 1} / {rsvpWordsRef.current.length}</span>
          </div>

          <div className="rsvp-progress-bar">
            <div className="rsvp-progress-fill" style={{ width: ((rsvpWordIdx + 1) / rsvpWordsRef.current.length * 100) + '%' }} />
          </div>

          <div className="rsvp-display">
            <div className="rsvp-word">
              {rsvpDone ? '✓ Done!' : (rsvpWordsRef.current[rsvpWordIdx] || '')}
            </div>
          </div>

          <div className="rsvp-controls">
            {!rsvpDone ? (
              <>
                <button className="btn btn-outline" onClick={resetRsvp}>Reset</button>
                <button className="btn btn-primary btn-lg" onClick={toggleRsvp}>
                  {rsvpRunning ? '⏸ Pause' : '▶ Play'}
                </button>
                <div className="rsvp-speed-mini">
                  <button onClick={() => { setRsvpSpeed(s => Math.max(50, s - 25)); if (rsvpRunning) { toggleRsvp(); setTimeout(toggleRsvp, 50); } }}>-</button>
                  <span>{rsvpSpeed}</span>
                  <button onClick={() => { setRsvpSpeed(s => Math.min(800, s + 25)); if (rsvpRunning) { toggleRsvp(); setTimeout(toggleRsvp, 50); } }}>+</button>
                </div>
              </>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={restart}>Done — Take a Test</button>
            )}
          </div>
          <p className="reading-hint" style={{ marginTop: '16px' }}>Press Space to play/pause</p>
        </div>
      )}

      {/* ── RESULT ── */}
      {phase === 'result' && result && (() => {
        const score = result.mode === 'voice' ? result.accuracy : result.comprehensionScore;
        const wpm = result.wpm || 0;
        const speedInfo = getSpeedLabel(wpm);
        const tip = getReadingTip(wpm);
        const isGoodScore = wpm >= 200 || (score != null && score >= 70);

        return (
        <div className="phase-result">
          {/* Celebration for good scores */}
          {isGoodScore && (
            <div className="celebration">
              {['🎉', '⭐', '🚀', '✨', '🏆'].map((e, i) => (
                <motion.span
                  key={i}
                  className="confetti"
                  initial={{ y: 0, opacity: 1, scale: 0 }}
                  animate={{ y: [-20, -80 - Math.random() * 60], x: (Math.random() - 0.5) * 200, opacity: [1, 1, 0], scale: [0, 1.2, 0.8] }}
                  transition={{ duration: 1.5 + Math.random(), delay: i * 0.15 }}
                >
                  {e}
                </motion.span>
              ))}
            </div>
          )}

          <motion.h1 className="page-title" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            Your Results
          </motion.h1>
          <div className="result-mode-badge">
            {result.mode === 'voice' ? '🎤 Voice Reading' : '👁️ Silent Reading'}
          </div>

          <div className="result-grid">
            {/* Speed */}
            <motion.div className="result-card glow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h3>Reading Speed</h3>
              <div className="speed-gauge">
                <div className="gauge-value">
                  <span className="gauge-number" style={{ color: speedInfo.color }}>{wpm}</span>
                  <span className="gauge-unit">WPM</span>
                </div>
                <div className="gauge-label" style={{ color: speedInfo.color }}>{speedInfo.label}</div>
              </div>
            </motion.div>

            {/* Accuracy / Comprehension */}
            {score != null && (
              <motion.div className="result-card glow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h3>{result.mode === 'voice' ? 'Pronunciation Accuracy' : 'Comprehension'}</h3>
                <div className="comprehension-score">
                  <svg viewBox="0 0 120 120" className="comprehension-ring">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                    <circle cx="60" cy="60" r="50" fill="none"
                      stroke={score >= 70 ? '#22c55e' : score >= 40 ? '#eab308' : '#ef4444'}
                      strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={String(2 * Math.PI * 50)}
                      strokeDashoffset={String(2 * Math.PI * 50 * (1 - score / 100))}
                      transform="rotate(-90 60 60)"
                      style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
                    />
                  </svg>
                  <div className="comprehension-value">
                    <span className="comp-number">{score}%</span>
                    <span className="comp-detail">
                      {result.mode === 'voice' ? (result.correctCount || 0) + ' words matched' : (result.correctCount || 0) + '/' + (result.totalQuestions || 0) + ' correct'}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Summary */}
            <motion.div className="result-card glow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h3>Summary</h3>
              <div className="stats-list">
                <div className="stat-item"><span className="stat-label">Passage</span><span className="stat-value">{result.passageTitle || '-'}</span></div>
                <div className="stat-item"><span className="stat-label">Words</span><span className="stat-value">{result.wordCount || 0}</span></div>
                {result.mode === 'voice' && <div className="stat-item"><span className="stat-label">Spoken</span><span className="stat-value">{result.spokenWordCount || 0}</span></div>}
                <div className="stat-item"><span className="stat-label">Time</span><span className="stat-value">{formatTime(result.readingTimeMs || 0)}</span></div>
                <div className="stat-item"><span className="stat-label">Raw WPM</span><span className="stat-value">{wpm}</span></div>
                <div className="stat-item"><span className="stat-label">Adjusted WPM</span><span className="stat-value highlight">{result.adjustedWpm || 0}</span></div>
              </div>
            </motion.div>
          </div>

          {/* Reading Tip */}
          <motion.div className="tip-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <span className="tip-icon">{tip.icon}</span>
            <div className="tip-content">
              <strong>Pro Tip</strong>
              <p>{tip.tip}</p>
            </div>
          </motion.div>

          {/* Question Review */}
          {result.questionResults && result.questionResults.length > 0 && (
            <motion.div className="result-review" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <h3>Question Review</h3>
              <div className="review-questions">
                {result.questionResults.map((q) => (
                  <div key={q.id} className={'review-question ' + (q.isCorrect ? 'correct' : 'incorrect')}>
                    <div className="review-header">
                      <span className={'review-icon ' + (q.isCorrect ? 'correct' : 'incorrect')}>{q.isCorrect ? '✓' : '✗'}</span>
                      <span>{q.question}</span>
                    </div>
                    <div className="review-answers">
                      <span className="your-answer">Your answer: <strong>{q.options?.[q.userAnswer] ?? 'No answer'}</strong></span>
                      {!q.isCorrect && <span className="correct-answer">Correct: <strong>{q.options?.[q.correctAnswer] ?? '-'}</strong></span>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="result-actions">
            <button className="btn btn-primary btn-lg" onClick={restart}>Take Another Test</button>
            <button className="btn btn-outline btn-lg" onClick={shareResults}>
              {shareText === 'Copied!' ? '✓ Copied!' : '📤 Share Score'}
            </button>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
