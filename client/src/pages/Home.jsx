import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoSpeedometer } from 'react-icons/io5';
import { HiBookOpen, HiChartBar, HiLightBulb, HiClock } from 'react-icons/hi2';

const features = [
  { icon: HiBookOpen, title: 'Curated Passages', desc: 'Read carefully selected texts across science, tech, psychology, and more.' },
  { icon: HiClock, title: 'Precise Timing', desc: 'Accurate WPM calculation with millisecond precision tracking.' },
  { icon: HiLightBulb, title: 'Comprehension Quiz', desc: 'Verify actual understanding with targeted questions after each reading.' },
  { icon: HiChartBar, title: 'Track Progress', desc: 'View your reading history with detailed stats and visual charts.' },
];

const speedLevels = [
  { range: '1–50', label: 'Beginner', color: '#ef4444' },
  { range: '51–100', label: 'Slow', color: '#f97316' },
  { range: '101–150', label: 'Below Avg', color: '#eab308' },
  { range: '151–200', label: 'Average', color: '#a3e635' },
  { range: '201–250', label: 'Good', color: '#22c55e' },
  { range: '251–300', label: 'Fast', color: '#3b82f6' },
  { range: '301–350', label: 'Speed Reader', color: '#8b5cf6' },
  { range: '350+', label: 'Elite', color: '#d946ef' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <section className="hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <motion.div
            className="hero-icon-wrapper"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <IoSpeedometer className="hero-icon" />
          </motion.div>
          <h1 className="hero-title">
            How Fast Do <span className="gradient-text">You</span> Read?
          </h1>
          <p className="hero-subtitle">
            Measure your reading speed, test your comprehension, and track your improvement over time. The average adult reads at 200 WPM — where do you stand?
          </p>
          <div className="hero-buttons">
            <motion.div
              className="btn btn-primary btn-lg"
              role="button"
              tabIndex={0}
              onClick={() => navigate('/test')}
              onKeyDown={e => e.key === 'Enter' && navigate('/test')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <IoSpeedometer /> Take the Test
            </motion.div>
            <motion.a
              href="#how-it-works"
              className="btn btn-outline btn-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Learn More
            </motion.a>
          </div>
        </motion.div>

        <div className="hero-bg" aria-hidden="true">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              className="particle"
              initial={{ x: Math.random() * 1000, y: Math.random() * 600, opacity: 0 }}
              animate={{ y: [null, Math.random() * -200], opacity: [0, 0.3, 0] }}
              transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
            />
          ))}
        </div>
      </section>

      <section className="speed-scale-section">
        <motion.h2 className="section-title" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          Reading Speed Scale
        </motion.h2>
        <div className="speed-scale">
          {speedLevels.map((level, i) => (
            <motion.div key={level.label} className="speed-level" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <div className="speed-bar" style={{ backgroundColor: level.color }} />
              <div className="speed-info">
                <span className="speed-label">{level.label}</span>
                <span className="speed-range">{level.range} WPM</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="how-section">
        <motion.h2 className="section-title" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          How It Works
        </motion.h2>
        <div className="steps">
          {['Choose a Passage', 'Read at Your Pace', 'Answer Questions', 'Get Your Score'].map((step, i) => (
            <motion.div key={step} className="step" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
              <div className="step-number">{i + 1}</div>
              <p className="step-text">{step}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="features-section">
        <motion.h2 className="section-title" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          Features
        </motion.h2>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} className="feature-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}>
              <Icon className="feature-icon" />
              <h3>{title}</h3>
              <p>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <motion.div className="cta-content" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
          <h2>Ready to Discover Your Speed?</h2>
          <p>It only takes a couple of minutes. Challenge yourself today.</p>
          <motion.div
            className="btn btn-primary btn-lg"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/test')}
            onKeyDown={e => e.key === 'Enter' && navigate('/test')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Reading Now
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
