import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/LocationMap.css';

// Fix default marker icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom heart marker icon
const heartIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIyNCIgZmlsbD0iI2U5MWU2MyI+4p2k77iPPC90ZXh0Pjwvc3ZnPg==',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function LocationMap({ coupleId }) {
  const [memories, setMemories] = useState([]);
  const [allMemories, setAllMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([20, 0]); // Default world center
  const [mapZoom, setMapZoom] = useState(2);

  useEffect(() => {
    fetchMemoriesWithLocations();
  }, [coupleId]);

  const fetchMemoriesWithLocations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5002/api/memories/${coupleId}`);
      const data = await response.json();
      
      if (data.success) {
        setAllMemories(data.memories);
        const withLocations = data.memories.filter(
          (m) => m.location?.latitude && m.location?.longitude
        );
        setMemories(withLocations);
        
        // Center map on first location if available
        if (withLocations.length > 0) {
          const first = withLocations[0].location;
          setMapCenter([first.latitude, first.longitude]);
          setMapZoom(withLocations.length === 1 ? 13 : 6);
        }
      }
    } catch (error) {
      console.error('Fetch memories error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    return '💝'; // Default heart icon for all memories
  };

  if (loading) {
    return <div className="loading">Loading map...</div>;
  }

  // Only show empty state if there are no memories at all
  if (allMemories.length === 0) {
    return null; // Don't show anything if no memories exist
  }

  // If memories exist but no locations, show message
  if (memories.length === 0) {
    return (
      <motion.div
        className="map-empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <p>📍 No locations added yet</p>
        <p className="subtitle">Add locations to your memories to see them on the map!</p>
      </motion.div>
    );
  }

  return (
    <div className="location-map-container">
      <motion.h2
        className="map-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Our Special Places
      </motion.h2>
      
      <motion.div
        className="map-wrapper"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', borderRadius: '16px' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {memories.map((memory) => (
            <Marker
              key={memory._id}
              position={[memory.location.latitude, memory.location.longitude]}
              icon={heartIcon}
            >
              <Popup>
                <div className="map-popup">
                  <div className="popup-header">
                    <span className="popup-icon">{getCategoryIcon(memory.category)}</span>
                    <span className="popup-date">
                      {format(new Date(memory.date), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <h3 className="popup-title">{memory.title}</h3>
                  {memory.description && (
                    <p className="popup-description">{memory.description}</p>
                  )}
                  {memory.media && memory.media.length > 0 && (
                    <div className="popup-media">
                      {memory.media[0].type === 'image' ? (
                        <img 
                          src={`http://localhost:5002${memory.media[0].url}`} 
                          alt={memory.title}
                          className="popup-image"
                        />
                      ) : (
                        <video 
                          src={`http://localhost:5002${memory.media[0].url}`}
                          controls
                          className="popup-video"
                        />
                      )}
                      {memory.media.length > 1 && (
                        <span className="media-count">+{memory.media.length - 1} more</span>
                      )}
                    </div>
                  )}
                  <div className="popup-location">📍 {memory.location.name}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </motion.div>
      
      <motion.div
        className="map-stats"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="stat-item">
          <span className="stat-icon">📍</span>
          <span className="stat-value">{memories.length}</span>
          <span className="stat-label">Places Visited</span>
        </div>
      </motion.div>
    </div>
  );
}

export default LocationMap;
