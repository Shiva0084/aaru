import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import TimeCenter from '../components/TimeCenter';
import MemoryTimeline from '../components/MemoryTimeline';
import LocationMap from '../components/LocationMap';
import Letters from '../components/Letters';
import MeetPlanner from '../components/MeetPlanner';
import MemoryThrowbacks from '../components/MemoryThrowbacks';
import '../styles/HomePage.css';

function HomePage() {
  const navigate = useNavigate();
  const [coupleData, setCoupleData] = useState(null);
  const [nextMeet, setNextMeet] = useState(null);

  useEffect(() => {
    const partner1Name = localStorage.getItem('partner1Name');
    const partner2Name = localStorage.getItem('partner2Name');
    const relationshipStartDate = localStorage.getItem('relationshipStartDate');
    const coupleId = localStorage.getItem('coupleId');

    if (!partner1Name || !partner2Name) {
      navigate('/');
      return;
    }

    setCoupleData({
      partner1Name,
      partner2Name,
      relationshipStartDate,
      coupleId,
    });
  }, [navigate]);

  if (!coupleData) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="home-container">
      <motion.header
        className="home-header"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="home-title">
          {coupleData.partner1Name} ❤️ {coupleData.partner2Name}
        </h1>
        <p className="home-subtitle">Our Digital Love Diary</p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <TimeCenter
          relationshipStartDate={coupleData.relationshipStartDate}
          nextMeetDate={nextMeet?.scheduledDate}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <MemoryTimeline coupleId={coupleData.coupleId} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <LocationMap coupleId={coupleData.coupleId} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
      >
        <Letters coupleId={coupleData.coupleId} currentUser="partner1" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <MeetPlanner 
          coupleId={coupleData.coupleId} 
          onNextMeetChange={setNextMeet}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
      >
        <MemoryThrowbacks coupleId={coupleData.coupleId} />
      </motion.div>
    </div>
  );
}

export default HomePage;
