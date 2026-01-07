import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import '../styles/MemoryTimeline.css';

function MemoryTimeline({ coupleId }) {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');
  const [showForm, setShowForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);
  const [geocoding, setGeocoding] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: { name: '', latitude: '', longitude: '' },
    mediaFiles: [],
  });

  useEffect(() => {
    fetchMemories();
  }, [coupleId, sort]);

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5002/api/memories/${coupleId}?sort=${sort}`
      );
      const data = await response.json();
      if (data.success) {
        setMemories(data.memories);
      }
    } catch (error) {
      console.error('Fetch memories error:', error);
    } finally {
      setLoading(false);
    }
  };

  const geocodeLocation = async (locationName) => {
    if (!locationName.trim()) return;
    
    setGeocoding(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        setFormData(prev => ({
          ...prev,
          location: {
            name: locationName,
            latitude: parseFloat(data[0].lat),
            longitude: parseFloat(data[0].lon),
          }
        }));
      }
    } catch (error) {
      console.error('Geocoding error:', error);
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingMemory
        ? `http://localhost:5002/api/memories/${editingMemory._id}`
        : 'http://localhost:5002/api/memories';
      
      const method = editingMemory ? 'PUT' : 'POST';
      
      // Use FormData for file uploads
      const submitData = new FormData();
      submitData.append('coupleId', coupleId);
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('date', formData.date);
      submitData.append('location', JSON.stringify(formData.location));
      
      // Append media files
      if (formData.mediaFiles && formData.mediaFiles.length > 0) {
        formData.mediaFiles.forEach(file => {
          submitData.append('media', file);
        });
      }
      
      const response = await fetch(endpoint, {
        method,
        body: submitData,
      });

      const data = await response.json();
      if (data.success) {
        fetchMemories();
        resetForm();
      }
    } catch (error) {
      console.error('Save memory error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this memory?')) return;
    
    try {
      const response = await fetch(`http://localhost:5002/api/memories/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      if (data.success) {
        fetchMemories();
      }
    } catch (error) {
      console.error('Delete memory error:', error);
    }
  };

  const handlePin = async (id) => {
    try {
      const response = await fetch(`http://localhost:5002/api/memories/${id}/pin`, {
        method: 'PATCH',
      });
      
      const data = await response.json();
      if (data.success) {
        fetchMemories();
      }
    } catch (error) {
      console.error('Pin toggle error:', error);
    }
  };

  const handleEdit = (memory) => {
    setEditingMemory(memory);
    setFormData({
      title: memory.title,
      description: memory.description || '',
      date: format(new Date(memory.date), 'yyyy-MM-dd'),
      location: memory.location || { name: '', latitude: '', longitude: '' },
      mediaFiles: [],
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      location: { name: '', latitude: '', longitude: '' },
      mediaFiles: [],
    });
    setEditingMemory(null);
    setShowForm(false);
  };

  return (
    <div className="memory-timeline">
      <div className="timeline-header">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Our Memories
        </motion.h2>
        
        <motion.button
          className="btn-add-memory"
          onClick={() => setShowForm(!showForm)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {showForm ? '✕ Cancel' : '+ Add Memory'}
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            className="memory-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="form-grid">
              <input
                type="text"
                placeholder="Memory title *"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
              
              <input
                type="text"
                placeholder="Location (e.g. 'Eiffel Tower, Paris')"
                value={formData.location.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, name: e.target.value },
                  })
                }
                onBlur={(e) => geocodeLocation(e.target.value)}
              />
              {geocoding && <span className="geocoding-status">📍 Finding location...</span>}
            </div>
            
            <textarea
              placeholder="Description (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
            
            <div className="file-upload-section">
              <label htmlFor="media-upload" className="file-upload-label">
                📸 Upload Photos/Videos (Optional)
              </label>
              <input
                id="media-upload"
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  setFormData({ ...formData, mediaFiles: files });
                }}
                className="file-upload-input"
              />
              {formData.mediaFiles.length > 0 && (
                <div className="file-preview">
                  <p>{formData.mediaFiles.length} file(s) selected</p>
                  <ul>
                    {formData.mediaFiles.map((file, idx) => (
                      <li key={idx}>{file.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <button type="submit" className="btn-submit">
              {editingMemory ? 'Update Memory' : 'Create Memory'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="timeline-filters">
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="pinned">Pinned First</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading memories...</div>
      ) : memories.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>No memories yet. Create your first one! 💕</p>
        </motion.div>
      ) : (
        <div className="memories-grid">
          <AnimatePresence>
            {memories.map((memory, index) => (
              <motion.div
                key={memory._id}
                className={`memory-card ${memory.isPinned ? 'pinned' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
              >
                {memory.isPinned && <div className="pin-badge">📌</div>}
                
                <div className="memory-card-clickable" onClick={() => setSelectedMemory(memory)}>
                  <div className="memory-header">
                    <div className="memory-date">
                      {format(new Date(memory.date), 'MMM dd, yyyy')}
                    </div>
                  </div>
                  
                  <h3 className="memory-title">{memory.title}</h3>
                  
                  {memory.description && (
                    <p className="memory-description">{memory.description}</p>
                  )}
                  
                  {memory.location?.name && (
                    <div className="memory-location">
                      📍 {memory.location.name}
                    </div>
                  )}
                </div>
                
                <div className="memory-actions">
                  <button onClick={() => handlePin(memory._id)} title="Pin/Unpin">
                    {memory.isPinned ? '📌' : '📍'}
                  </button>
                  <button onClick={() => handleEdit(memory)} title="Edit">
                    ✏️
                  </button>
                  <button onClick={() => handleDelete(memory._id)} title="Delete">
                    🗑️
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Full Memory Detail Modal */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            className="memory-detail-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMemory(null)}
          >
            <motion.div
              className="memory-detail-modal"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                className="detail-modal-close"
                onClick={() => setSelectedMemory(null)}
              >
                ✕
              </button>
              
              <div className="detail-modal-content">
                <div className="detail-header">
                  <h2 className="detail-title">{selectedMemory.title}</h2>
                  <div className="detail-date">
                    {format(new Date(selectedMemory.date), 'MMMM dd, yyyy')}
                  </div>
                </div>
                
                {selectedMemory.media && selectedMemory.media.length > 0 && (
                  <div className="detail-media-gallery">
                    {selectedMemory.media.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="detail-media-item"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMedia({ items: selectedMemory.media, currentIndex: idx, title: selectedMemory.title });
                        }}
                      >
                        {item.type === 'image' ? (
                          <img 
                            src={`http://localhost:5002${item.url}`} 
                            alt={selectedMemory.title}
                            className="detail-image"
                          />
                        ) : (
                          <video 
                            src={`http://localhost:5002${item.url}`}
                            controls
                            className="detail-video"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {selectedMemory.description && (
                  <div className="detail-description">
                    <h3>Description</h3>
                    <p>{selectedMemory.description}</p>
                  </div>
                )}
                
                {selectedMemory.location?.name && (
                  <div className="detail-location">
                    <h3>Location</h3>
                    <p>📍 {selectedMemory.location.name}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Viewer Modal */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            className="media-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMedia(null)}
          >
            <motion.div
              className="media-modal"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                className="modal-close"
                onClick={() => setSelectedMedia(null)}
              >
                ✕
              </button>
              
              <div className="media-modal-content">
                {selectedMedia.items[selectedMedia.currentIndex].type === 'image' ? (
                  <img 
                    src={`http://localhost:5002${selectedMedia.items[selectedMedia.currentIndex].url}`}
                    alt={selectedMedia.title}
                    className="modal-media"
                  />
                ) : (
                  <video 
                    src={`http://localhost:5002${selectedMedia.items[selectedMedia.currentIndex].url}`}
                    controls
                    autoPlay
                    className="modal-media"
                  />
                )}
                
                {selectedMedia.items.length > 1 && (
                  <div className="media-navigation">
                    <button
                      className="nav-btn prev"
                      onClick={() => setSelectedMedia({
                        ...selectedMedia,
                        currentIndex: (selectedMedia.currentIndex - 1 + selectedMedia.items.length) % selectedMedia.items.length
                      })}
                      disabled={selectedMedia.currentIndex === 0}
                    >
                      ‹
                    </button>
                    <span className="media-counter">
                      {selectedMedia.currentIndex + 1} / {selectedMedia.items.length}
                    </span>
                    <button
                      className="nav-btn next"
                      onClick={() => setSelectedMedia({
                        ...selectedMedia,
                        currentIndex: (selectedMedia.currentIndex + 1) % selectedMedia.items.length
                      })}
                      disabled={selectedMedia.currentIndex === selectedMedia.items.length - 1}
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MemoryTimeline;
