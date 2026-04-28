import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getCurrentUser, isUserLoggedIn } from '../services/authService';
import { getVehicleById } from '../services/vehicleService';
import './VehicleDetails.css';

export default function VehicleDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check authentication
    if (!isUserLoggedIn()) {
      navigate('/login');
      return;
    }

    const currentUser = getCurrentUser();
    setUser(currentUser);

    // Fetch vehicle details
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        const data = await getVehicleById(id);
        setVehicle(data || null);
        setError('');
      } catch (err) {
        console.error('Failed to fetch vehicle:', err);
        setError('Failed to load vehicle details. Please try again later.');
        setVehicle(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchVehicle();
    }
  }, [id, navigate]);

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleBookNow = () => {
    if (vehicle && vehicle.status === 'AVAILABLE') {
      navigate('/booking', { state: { vehicle } });
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'status-available';
      case 'BOOKED':
        return 'status-booked';
      case 'MAINTENANCE':
        return 'status-maintenance';
      default:
        return 'status-default';
    }
  };

  const getStatusBadgeText = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return '✓ Available';
      case 'BOOKED':
        return '✗ Booked';
      case 'MAINTENANCE':
        return '⚙ Maintenance';
      default:
        return status;
    }
  };

  if (!user) {
    return (
      <div className="vehicle-details-page">
        <Navbar />
        <div className="loading-message">Loading...</div>
      </div>
    );
  }

  return (
    <div className="vehicle-details-page">
      <Navbar />
      <main className="vehicle-details-main">
        {/* Header */}
        <section className="details-header">
          <div className="header-content">
            <button className="back-btn" onClick={handleBackToHome} title="Go back to vehicles">
              ← Back to Vehicles
            </button>
            <h1>Vehicle Details</h1>
          </div>
        </section>

        {/* Details Section */}
        <div className="details-container">
          {loading && (
            <div className="loading-message">
              <p>Loading vehicle details...</p>
            </div>
          )}

          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button className="retry-btn" onClick={handleBackToHome}>
                Go Back
              </button>
            </div>
          )}

          {!loading && !error && vehicle && (
            <div className="vehicle-details-card">
              {/* Image Section */}
              <div className="vehicle-image-section">
                <img
                  src={vehicle.imageUrl || '/placeholder-vehicle.png'}
                  alt={vehicle.name}
                  className="vehicle-detail-image"
                />
                <span className={`status-badge ${getStatusBadgeClass(vehicle.status)}`}>
                  {getStatusBadgeText(vehicle.status)}
                </span>
              </div>

              {/* Details Section */}
              <div className="vehicle-details-content">
                <div className="details-header-section">
                  <div>
                    <h2 className="vehicle-title">{vehicle.name || 'Vehicle'}</h2>
                    <p className="vehicle-type">{vehicle.type || 'Premium Vehicle'}</p>
                  </div>
                  <div className="price-section">
                    <span className="price-amount">₹{vehicle.pricePerDay || 'N/A'}</span>
                    <span className="price-period">/day</span>
                  </div>
                </div>

                {/* Vehicle Info Grid */}
                <div className="vehicle-info-grid">
                  <div className="info-item">
                    <span className="info-label">📍 Location</span>
                    <span className="info-value">{vehicle.location || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">🔧 Mileage</span>
                    <span className="info-value">{vehicle.mileage || 'N/A'} km</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">🚗 Type</span>
                    <span className="info-value">{vehicle.type || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">📊 Status</span>
                    <span className={`info-value status-text ${vehicle.status?.toLowerCase() || 'unknown'}`}>
                      {vehicle.status || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                {vehicle.description && (
                  <div className="vehicle-description">
                    <h3>Description</h3>
                    <p>{vehicle.description}</p>
                  </div>
                )}

                {/* Features/Additional Info */}
                <div className="vehicle-features">
                  <h3>Features</h3>
                  <ul className="features-list">
                    <li>✅ Fully insured</li>
                    <li>✅ 24/7 road assistance</li>
                    <li>✅ Free cancellation up to 2 hours</li>
                    <li>✅ Unlimited kilometers</li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="action-buttons">
                  <button
                    className={`book-btn ${vehicle.status !== 'AVAILABLE' ? 'disabled' : ''}`}
                    onClick={handleBookNow}
                    disabled={vehicle.status !== 'AVAILABLE'}
                    title={vehicle.status !== 'AVAILABLE' ? 'This vehicle is not available for booking' : 'Click to proceed with booking'}
                  >
                    {vehicle.status === 'AVAILABLE' ? '🎯 Book Now' : `Not Available (${vehicle.status})`}
                  </button>
                  <button className="contact-btn" onClick={handleBackToHome}>
                    📱 Contact Support
                  </button>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && !vehicle && (
            <div className="no-vehicle-message">
              <div className="no-vehicle-icon">🚗</div>
              <h3>Vehicle not found</h3>
              <p>The vehicle you're looking for doesn't exist.</p>
              <button className="back-home-btn" onClick={handleBackToHome}>
                Back to Vehicles
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="vehicle-details-footer">
        <p>&copy; 2024 DriveEase. All rights reserved.</p>
      </footer>
    </div>
  );
}
