import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import ProposalPage from './pages/ProposalPage';
import HomePage from './pages/HomePage';
import './styles/index.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        {/* Star particles background */}
        <div className="star-particles">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="star"></div>
          ))}
        </div>
        
        <ThemeToggle />
        <Routes>
          <Route path="/" element={<ProposalPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
