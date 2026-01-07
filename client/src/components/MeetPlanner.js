import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isBefore, isAfter } from 'date-fns';
import '../styles/MeetPlanner.css';

function MeetPlanner({ coupleId, onNextMeetChange }) {
  const [meets, setMeets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');
  const [showForm, setShowForm] = useState(false);
  const [editingMeet, setEditingMeet] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduledDate: '',
    scheduledTime: '',
    location: { name: '', latitude: '', longitude: '' },
  });

  useEffect(() => {
    fetchMeets();
  }, [coupleId, filter]);

  const fetchMeets = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5002/api/meets/${coupleId}?filter=${filter}`
      );
      const data = await response.json();
      if (data.success) {
        setMeets(data.meets);
        
        // Find next upcoming meet and notify parent
        if (onNextMeetChange) {
          const nextMeet = data.meets.find(
            (m) => !m.isCompleted && isAfter(new Date(m.scheduledDate), new Date())
          );
          onNextMeetChange(nextMeet);
        }
      }
    } catch (error) {
      console.error('Fetch meets error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const scheduledDateTime = `${formData.scheduledDate}T${formData.scheduledTime}:00`;
      
      const endpoint = editingMeet
        ? `http://localhost:5002/api/meets/${editingMeet._id}`
        : 'http://localhost:5002/api/meets';
      
      const method = editingMeet ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          scheduledDate: scheduledDateTime,
          coupleId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchMeets();
        resetForm();
      }
    } catch (error) {
      console.error('Save meet error:', error);
    }
  };

  const handleComplete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5002/api/meets/${id}/complete`, {
        method: 'PATCH',
      });
      
      const data = await response.json();
      if (data.success) {
        fetchMeets();
      }
    } catch (error) {
      console.error('Complete meet error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this meet?')) return;
    
    try {
      const response = await fetch(`http://localhost:5002/api/meets/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      if (data.success) {
        fetchMeets();
      }
    } catch (error) {
      console.error('Delete meet error:', error);
    }
  };

  const handleEdit = (meet) => {
    setEditingMeet(meet);
    const dateTime = new Date(meet.scheduledDate);
    setFormData({
      title: meet.title,
      description: meet.description || '',
      scheduledDate: format(dateTime, 'yyyy-MM-dd'),
      scheduledTime: format(dateTime, 'HH:mm'),
      location: meet.location || { name: '', latitude: '', longitude: '' },
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      scheduledDate: '',
      scheduledTime: '',
      location: { name: '', latitude: '', longitude: '' },
    });
    setEditingMeet(null);
    setShowForm(false);
  };

  const isPastDate = (date) => {
    return isBefore(new Date(date), new Date());
  };

  return (
    <div className="meet-planner">
      <div className="planner-header">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Meet Planner
        </motion.h2>
        
        <motion.button
          className="btn-plan-meet"
          onClick={() => setShowForm(!showForm)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {showForm ? '✕ Cancel' : '+ Plan Meet'}
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            className="meet-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="form-grid">
              <input
                type="text"
                placeholder="Meet title *"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                required
              />
              
              <input
                type="time"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                required
              />
              
              <input
                type="text"
                placeholder="Location (optional)"
                value={formData.location.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, name: e.target.value },
                  })
                }
              />
            </div>
            
            <textarea
              placeholder="Description (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
            
            <button type="submit" className="btn-submit">
              {editingMeet ? 'Update Meet' : 'Plan Meet'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="planner-filters">
        <button
          className={`filter-tab ${filter === 'upcoming' ? 'active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          Upcoming
        </button>
        <button
          className={`filter-tab ${filter === 'past' ? 'active' : ''}`}
          onClick={() => setFilter('past')}
        >
          Past
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading meets...</div>
      ) : meets.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>📅 No meets planned yet</p>
          <p className="subtitle">Plan your next date together!</p>
        </motion.div>
      ) : (
        <div className="meets-grid">
          <AnimatePresence>
            {meets.map((meet, index) => (
              <motion.div
                key={meet._id}
                className={`meet-card ${meet.isCompleted ? 'completed' : ''} ${
                  isPastDate(meet.scheduledDate) && !meet.isCompleted ? 'overdue' : ''
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="meet-header">
                  <div className="meet-status">
                    {meet.isCompleted ? '✅' : isPastDate(meet.scheduledDate) ? '⏰' : '📅'}
                  </div>
                  <div className="meet-datetime">
                    <div className="meet-date">
                      {format(new Date(meet.scheduledDate), 'MMM dd, yyyy')}
                    </div>
                    <div className="meet-time">
                      {format(new Date(meet.scheduledDate), 'h:mm a')}
                    </div>
                  </div>
                </div>
                
                <h3 className="meet-title">{meet.title}</h3>
                
                {meet.description && (
                  <p className="meet-description">{meet.description}</p>
                )}
                
                {meet.location?.name && (
                  <div className="meet-location">
                    📍 {meet.location.name}
                  </div>
                )}
                
                <div className="meet-actions">
                  {!meet.isCompleted && !isPastDate(meet.scheduledDate) && (
                    <>
                      <button onClick={() => handleEdit(meet)} title="Edit">
                        ✏️
                      </button>
                      <button onClick={() => handleComplete(meet._id)} title="Mark as completed">
                        ✓ Complete
                      </button>
                    </>
                  )}
                  {!meet.isCompleted && isPastDate(meet.scheduledDate) && (
                    <button onClick={() => handleComplete(meet._id)} title="Mark as completed">
                      ✓ Complete
                    </button>
                  )}
                  <button onClick={() => handleDelete(meet._id)} title="Delete">
                    🗑️
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default MeetPlanner;
