import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isBefore } from 'date-fns';
import '../styles/Letters.css';

function Letters({ coupleId, currentUser }) {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLetter, setEditingLetter] = useState(null);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    visibility: 'both',
    unlockedDate: '',
  });

  useEffect(() => {
    fetchLetters();
  }, [coupleId, currentUser]);

  const fetchLetters = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5002/api/letters/${coupleId}?viewer=${currentUser}`
      );
      const data = await response.json();
      if (data.success) {
        setLetters(data.letters);
      }
    } catch (error) {
      console.error('Fetch letters error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingLetter
        ? `http://localhost:5002/api/letters/${editingLetter._id}`
        : 'http://localhost:5002/api/letters';
      
      const method = editingLetter ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          coupleId,
          writtenBy: currentUser,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchLetters();
        resetForm();
      }
    } catch (error) {
      console.error('Save letter error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this letter?')) return;
    
    try {
      const response = await fetch(`http://localhost:5002/api/letters/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      if (data.success) {
        fetchLetters();
        if (selectedLetter?._id === id) setSelectedLetter(null);
      }
    } catch (error) {
      console.error('Delete letter error:', error);
    }
  };

  const handleEdit = (letter) => {
    setEditingLetter(letter);
    setFormData({
      title: letter.title,
      content: letter.content,
      visibility: letter.visibility,
      unlockedDate: letter.unlockedDate
        ? format(new Date(letter.unlockedDate), 'yyyy-MM-dd')
        : '',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      visibility: 'both',
      unlockedDate: '',
    });
    setEditingLetter(null);
    setShowForm(false);
  };

  const isLocked = (letter) => {
    if (letter.visibility === 'writer-only' && letter.writtenBy !== currentUser) {
      return true;
    }
    if (letter.visibility === 'unlocked-date' && letter.unlockedDate) {
      return isBefore(new Date(), new Date(letter.unlockedDate));
    }
    return false;
  };

  const getVisibilityLabel = (visibility) => {
    switch (visibility) {
      case 'both': return '👥 Both can see';
      case 'writer-only': return '🔒 Private';
      case 'unlocked-date': return '⏰ Timed';
      default: return '';
    }
  };

  return (
    <div className="letters-container">
      <div className="letters-header">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Love Letters 💌
        </motion.h2>
        
        <motion.button
          className="btn-write-letter"
          onClick={() => setShowForm(!showForm)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {showForm ? '✕ Cancel' : '✍️ Write Letter'}
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            className="letter-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <input
              type="text"
              placeholder="Letter title *"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            
            <textarea
              placeholder="Write your letter... *"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows="8"
              required
            />
            
            <div className="form-row">
              <select
                value={formData.visibility}
                onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
              >
                <option value="both">👥 Both can see</option>
                <option value="writer-only">🔒 Keep private (only I can see)</option>
                <option value="unlocked-date">⏰ Unlock on a date</option>
              </select>
              
              {formData.visibility === 'unlocked-date' && (
                <input
                  type="date"
                  value={formData.unlockedDate}
                  onChange={(e) => setFormData({ ...formData, unlockedDate: e.target.value })}
                  required
                />
              )}
            </div>
            
            <button type="submit" className="btn-submit">
              {editingLetter ? 'Update Letter' : 'Send Letter'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="loading">Loading letters...</div>
      ) : letters.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>No letters yet. Write your first love letter! 💕</p>
        </motion.div>
      ) : (
        <div className="letters-grid">
          <AnimatePresence>
            {letters.map((letter, index) => (
              <motion.div
                key={letter._id}
                className={`letter-card ${letter.writtenBy === currentUser ? 'own-letter' : 'partner-letter'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedLetter(letter)}
              >
                <div className="letter-envelope">
                  <div className="letter-icon">💌</div>
                  <h3 className="letter-title">{letter.title}</h3>
                  <div className="letter-meta">
                    <span className="letter-from">
                      From: {letter.writtenBy === currentUser ? 'You' : 'Your Love'}
                    </span>
                    <span className="letter-date">
                      {format(new Date(letter.createdAt), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <div className="letter-visibility">
                    {getVisibilityLabel(letter.visibility)}
                    {letter.visibility === 'unlocked-date' && letter.unlockedDate && (
                      <span className="unlock-date">
                        {' '}• Unlocks {format(new Date(letter.unlockedDate), 'MMM dd')}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {selectedLetter && (
          <motion.div
            className="letter-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedLetter(null)}
          >
            <motion.div
              className="letter-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="modal-close" onClick={() => setSelectedLetter(null)}>
                ✕
              </button>
              
              <div className="modal-header">
                <h2>{selectedLetter.title}</h2>
                <div className="modal-meta">
                  <span>From: {selectedLetter.writtenBy === currentUser ? 'You' : 'Your Love'}</span>
                  <span>{format(new Date(selectedLetter.createdAt), 'MMMM dd, yyyy')}</span>
                </div>
              </div>
              
              <div className="modal-content">
                <p>{selectedLetter.content}</p>
              </div>
              
              {selectedLetter.writtenBy === currentUser && (
                <div className="modal-actions">
                  <button onClick={() => { handleEdit(selectedLetter); setSelectedLetter(null); }}>
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(selectedLetter._id)}>
                    🗑️ Delete
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Letters;
