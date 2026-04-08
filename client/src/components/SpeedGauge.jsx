import { motion } from 'framer-motion';
import { getSpeedLabel } from '../utils/speedLabel';

export default function SpeedGauge({ wpm, label: customLabel }) {
  const safeWpm = typeof wpm === 'number' && isFinite(wpm) ? wpm : 0;
  const { label, color } = getSpeedLabel(safeWpm);
  const maxWpm = 800;
  const rotation = Math.min((safeWpm / maxWpm) * 180, 180);

  return (
    <div className="speed-gauge" role="img" aria-label={`Reading speed: ${safeWpm} words per minute, ${customLabel || label}`}>
      <div className="gauge-visual">
        <svg viewBox="0 0 200 120" className="gauge-svg" aria-hidden="true">
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" strokeLinecap="round" />
          <motion.path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: rotation / 180 }} transition={{ duration: 1.5, ease: 'easeOut' }} />
          <motion.line x1="100" y1="100" x2="100" y2="30" stroke={color} strokeWidth="3" strokeLinecap="round" style={{ transformOrigin: '100px 100px' }} initial={{ rotate: -90 }} animate={{ rotate: rotation - 90 }} transition={{ duration: 1.5, ease: 'easeOut' }} />
          <circle cx="100" cy="100" r="6" fill={color} />
        </svg>
      </div>
      <div className="gauge-value">
        <span className="gauge-number">{safeWpm}</span>
        <span className="gauge-unit">WPM</span>
      </div>
      <div className="gauge-label" style={{ color }}>{customLabel || label}</div>
    </div>
  );
}
