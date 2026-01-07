import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, getMonth, getDate } from 'date-fns';
import '../styles/MemoryThrowbacks.css';

function MemoryThrowbacks({ coupleId }) {
  const [throwbacks, setThrowbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchThrowbacks();
  }, [coupleId]);

  const fetchThrowbacks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5002/api/memories/${coupleId}`);
      const data = await response.json();
      
      if (data.success) {
        const today = new Date();
        const todayMonth = getMonth(today);
        const todayDate = getDate(today);
        
        // Filter memories that happened on this day in previous years
        const onThisDay = data.memories.filter(memory => {
          const memoryDate = new Date(memory.date);
          const memoryYear = memoryDate.getFullYear();
          const currentYear = today.getFullYear();
          
          return (
            getMonth(memoryDate) === todayMonth &&
            getDate(memoryDate) === todayDate &&
            memoryYear < currentYear
          );
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
        
        setThrowbacks(onThisDay);
      }
    } catch (error) {
      console.error('Fetch throwbacks error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getYearsAgo = (date) => {
    const years = new Date().getFullYear() - new Date(date).getFullYear();
    return years === 1 ? '1 year ago' : `${years} years ago`;
  };

  if (loading) {
    return null;
  }

  if (throwbacks.length === 0) {
    return null; // Don't show section if no throwbacks
  }

  return (
    <div className="memory-throwbacks">
      <motion.h2
        className="throwbacks-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        🎉 On This Day
      </motion.h2>
      
      <motion.p
        className="throwbacks-subtitle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Memories from {format(new Date(), 'MMMM d')}
      </motion.p>

      <div className="throwbacks-grid">
        <AnimatePresence>
          {throwbacks.map((memory, index) => (
            <motion.div
              key={memory._id}
              className="throwback-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="throwback-badge">
                {getYearsAgo(memory.date)}
              </div>
              
              {memory.media && memory.media.length > 0 && (
                <div className="throwback-media">
                  {memory.media[0].type === 'image' ? (
                    <img 
                      src={`http://localhost:5002${memory.media[0].url}`} 
                      alt={memory.title}
                      className="throwback-image"
                    />
                  ) : (
                    <video 
                      src={`http://localhost:5002${memory.media[0].url}`}
                      className="throwback-video"
                      muted
                    />
                  )}
                </div>
              )}
              
              <div className="throwback-content">
                <div className="throwback-date">
                  {format(new Date(memory.date), 'MMM d, yyyy')}
                </div>
                <h3 className="throwback-title">{memory.title}</h3>
                {memory.description && (
                  <p className="throwback-description">{memory.description}</p>
                )}
                {memory.location?.name && (
                  <div className="throwback-location">
                    📍 {memory.location.name}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default MemoryThrowbacks;
