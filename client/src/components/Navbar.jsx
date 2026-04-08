import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoSpeedometer } from 'react-icons/io5';
import { HiHome, HiBookOpen, HiChartBar } from 'react-icons/hi2';

export default function Navbar() {
  const location = useLocation();

  const links = [
    { to: '/', label: 'Home', icon: HiHome },
    { to: '/test', label: 'Start Test', icon: HiBookOpen },
    { to: '/stats', label: 'Stats', icon: HiChartBar },
  ];

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <Link to="/" className="navbar-brand">
        <IoSpeedometer className="brand-icon" />
        <span className="brand-text">Velocity</span>
      </Link>

      <div className="navbar-links">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`nav-link ${location.pathname === to ? 'active' : ''}`}
          >
            <Icon className="nav-icon" />
            <span>{label}</span>
            {location.pathname === to && (
              <motion.div
                className="nav-indicator"
                layoutId="nav-indicator"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </Link>
        ))}
      </div>
    </motion.nav>
  );
}
