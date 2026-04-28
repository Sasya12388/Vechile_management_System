import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getAvailableVehicles } from '../services/vehicleService';
import { isUserLoggedIn } from '../services/authService';
import '../styles/Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const data = await getAvailableVehicles();
        setVehicles(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch vehicles:', err);
        setError('Failed to load vehicles. Please try again later.');
        setVehicles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  const handleBookNow = (vehicle) => {
    if (isUserLoggedIn()) {
      // Navigate to vehicle details page to show full info
      navigate(`/vehicle/${vehicle.id}`);
    } else {
      // User is not logged in, redirect to login
      navigate('/login');
    }
  };

  const handleLocationChange = (locationName) => {
    setSelectedLocation(locationName);
  };

  const handleHomeClick = () => {
    setSelectedLocation('');
  };

  const filteredVehicles = selectedLocation
    ? vehicles.filter(
        (vehicle) =>
          vehicle.location?.toLowerCase() === selectedLocation.toLowerCase()
      )
    : vehicles;

  return (
    <div className="home-page">
      <Navbar
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationChange}
        onHomeClick={handleHomeClick}
      />
      <main className="home-main">
        <section className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">Welcome to DriveEase</h1>
            <p className="hero-subtitle">
              Find the perfect vehicle for your journey. Easy, affordable, and reliable car rentals.
            </p>
          </div>
        </section>

        <section className="vehicles-section">
          <div className="vehicles-container">
            <h2 className="section-title">Available Vehicles</h2>
            
            {loading && (
              <div className="loading-message">
                <p>Loading vehicles...</p>
              </div>
            )}

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}

            {!loading && filteredVehicles.length === 0 && !error && (
              <div className="no-vehicles-message">
                <p>No vehicles available at the moment.</p>
              </div>
            )}

            {!loading && filteredVehicles.length > 0 && (
              <div className="vehicles-grid">
                {filteredVehicles.map((vehicle) => (
                  <div key={vehicle.id} className="vehicle-card">
                    <div className="vehicle-image-wrapper">
                      <img
                        src={vehicle.imageUrl}
                        alt={vehicle.name}
                        className="vehicle-image"
                      />
                    </div>
                    <div className="vehicle-info">
                      <h3 className="vehicle-name">{vehicle.name}</h3>
                      <p className="vehicle-description">{vehicle.description || 'Premium rental vehicle'}</p>
                      <div className="vehicle-footer">
                        <div className="vehicle-price">
                          <span className="price-amount">₹{vehicle.pricePerDay}</span>
                          <span className="price-period">/day</span>
                        </div>
                        <button
                          className="book-btn"
                          onClick={() => handleBookNow(vehicle)}
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="features-section">
          <div className="features-container">
            <div className="feature-card">
              <div className="feature-icon">🚗</div>
              <h3>Wide Selection</h3>
              <p>Choose from our diverse fleet of vehicles</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Competitive rates with no hidden charges</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Safe & Secure</h3>
              <p>Fully insured vehicles with 24/7 support</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Easy Booking</h3>
              <p>Quick and hassle-free reservation process</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <p>&copy; 2024 DriveEase. All rights reserved.</p>
      </footer>
    </div>
  );
}
