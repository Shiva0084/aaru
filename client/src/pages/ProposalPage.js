import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../styles/ProposalPage.css';

function ProposalPage() {
  const navigate = useNavigate();
  const girlName = 'Aaru';
  const boyName = 'Deep';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [alreadyAccepted, setAlreadyAccepted] = useState(false);

  // Check if proposal already accepted
  useEffect(() => {
    const coupleId = localStorage.getItem('coupleId');
    const partner1Name = localStorage.getItem('partner1Name');
    const partner2Name = localStorage.getItem('partner2Name');
    
    if (coupleId && partner1Name && partner2Name) {
      setAlreadyAccepted(true);
      setTimeout(() => {
        navigate('/home');
      }, 500);
    }
  }, [navigate]);

  const handleAcceptProposal = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5002/api/proposal/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          partner1Name: boyName,
          partner2Name: girlName,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to accept proposal');
      }

      const data = await response.json();

      // Save to localStorage
      localStorage.setItem('relationshipStartDate', data.relationshipStartDate);
      localStorage.setItem('coupleId', data.coupleId);
      localStorage.setItem('partner1Name', boyName);
      localStorage.setItem('partner2Name', girlName);

      setProposalAccepted(true);

      // Redirect after animation
      setTimeout(() => {
        navigate('/home');
      }, 1500);
    } catch (err) {
      console.warn('Falling back to offline acceptance:', err);
      const fallbackDate = new Date().toISOString();
      localStorage.setItem('relationshipStartDate', fallbackDate);
      localStorage.setItem('coupleId', 'offline-couple');
      localStorage.setItem('partner1Name', boyName);
      localStorage.setItem('partner2Name', girlName);
      setProposalAccepted(true);
      setTimeout(() => {
        navigate('/home');
      }, 1200);
    } finally {
      setLoading(false);
    }
  };

  if (alreadyAccepted) {
    return (
      <div className="proposal-container">
        <motion.div
          className="proposal-success"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>Redirecting to your love diary...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="proposal-container">
      <motion.div
        className="proposal-content"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <motion.h1
          className="proposal-title"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Our Love Story
        </motion.h1>

        <motion.p
          className="proposal-subtitle"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          Deep is asking Aaru a forever question
        </motion.p>

        {!proposalAccepted && (
          <motion.div
            className="proposal-form"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <div className="proposal-names">
              <div className="name-pill boy">{boyName}</div>
              <span className="heart-separator">❤️</span>
              <div className="name-pill girl">{girlName}</div>
            </div>

            <p className="proposal-question">Aaru, will you be mine forever?</p>

            {error && <p className="error-message">{error}</p>}

            <motion.button
              className="btn-accept"
              onClick={handleAcceptProposal}
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? 'Starting our journey...' : '💕 Yes, Forever'}
            </motion.button>
          </motion.div>
        )}

        {proposalAccepted && (
          <motion.div
            className="proposal-success"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 100 }}
          >
            <motion.p
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ❤️ Yes! Redirecting...
            </motion.p>
          </motion.div>
        )}

        <motion.div
          className="hearts"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 0.8 }}
        >
          {[...Array(5)].map((_, i) => (
            <motion.span
              key={i}
              className="heart"
              animate={{
                y: [0, -100],
                opacity: [1, 0],
              }}
              transition={{
                duration: 3,
                delay: i * 0.3,
                repeat: Infinity,
              }}
            >
              ♥
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default ProposalPage;
