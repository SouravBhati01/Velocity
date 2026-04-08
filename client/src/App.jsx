import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import './App.css';

// Code splitting: each page loads only when visited (Phase 3)
const Home = lazy(() => import('./pages/Home'));
const Test = lazy(() => import('./pages/Test'));
const Stats = lazy(() => import('./pages/Stats'));

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <h1 className="page-title" style={{ fontSize: '4rem', marginBottom: '8px' }}>404</h1>
      <p style={{ color: '#9494b0', marginBottom: '24px' }}>Page not found</p>
      <Link to="/" className="btn btn-primary">Go Home</Link>
    </div>
  );
}

// ErrorBoundary resets on route change via key={pathname} (Phase 2)
function LocationAwareErrorBoundary({ children }) {
  const location = useLocation();
  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <LocationAwareErrorBoundary>
            <Suspense fallback={<div className="loading-text" style={{ padding: '60px 20px' }}>Loading...</div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/test" element={<Test />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </LocationAwareErrorBoundary>
        </main>
        <footer className="footer">
          <p>Velocity &copy; 2026 &middot; Measure Your Reading Speed</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
