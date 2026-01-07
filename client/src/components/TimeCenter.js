import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { formatDistanceStrict, differenceInSeconds, format } from 'date-fns';
import '../styles/TimeCenter.css';

function TimeCenter({ relationshipStartDate, nextMeetDate }) {
  const [elapsedTime, setElapsedTime] = useState('');
  const [countdown, setCountdown] = useState('');
  const [stats, setStats] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      if (relationshipStartDate) {
        const start = new Date(relationshipStartDate);
        const now = new Date();
        
        // Elapsed time
        setElapsedTime(formatDistanceStrict(start, now));
        
        // Calculate detailed stats
        const totalSeconds = differenceInSeconds(now, start);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        setStats({ days, hours, minutes, seconds });
      }

      if (nextMeetDate) {
        const meet = new Date(nextMeetDate);
        const now = new Date();
        
        if (meet > now) {
          setCountdown(formatDistanceStrict(now, meet));
        } else {
          setCountdown('Meet time has passed!');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [relationshipStartDate, nextMeetDate]);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: 'easeOut',
      },
    }),
  };

  return (
    <div className="time-center">
      <motion.h2
        className="time-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Our Time Together
      </motion.h2>

      <div className="time-grid">
        <motion.div
          className="time-card main-timer"
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="timer-icon">⏱️</div>
          <div className="timer-label">Together For</div>
          <div className="timer-value">{elapsedTime || 'Loading...'}</div>
        </motion.div>

        <motion.div
          className="time-card stat-card"
          custom={1}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="stat-number">{stats.days}</div>
          <div className="stat-label">Days</div>
        </motion.div>

        <motion.div
          className="time-card stat-card"
          custom={2}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="stat-number">{stats.hours}</div>
          <div className="stat-label">Hours</div>
        </motion.div>

        <motion.div
          className="time-card stat-card"
          custom={3}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="stat-number">{stats.minutes}</div>
          <div className="stat-label">Minutes</div>
        </motion.div>

        <motion.div
          className="time-card stat-card"
          custom={4}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="stat-number">{stats.seconds}</div>
          <div className="stat-label">Seconds</div>
        </motion.div>

        {nextMeetDate && (
          <motion.div
            className="time-card countdown-card"
            custom={5}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover={{ scale: 1.02 }}
          >
            <div className="timer-icon">💕</div>
            <div className="timer-label">Next Meet In</div>
            <div className="timer-value countdown">{countdown}</div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default TimeCenter;
