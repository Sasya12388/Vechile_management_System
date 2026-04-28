import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getCurrentUser, isUserLoggedIn } from '../services/authService';
import { createBooking } from '../services/bookingService';
import './Booking.css';

export default function Booking() {
  const navigate = useNavigate();
  const location = useLocation();
  const [vehicle, setVehicle] = useState(null);
  const [user, setUser] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!isUserLoggedIn()) {
      navigate('/login');
      return;
    }

    // Get logged-in user
    const currentUser = getCurrentUser();
    setUser(currentUser);

    // Get vehicle data from navigation state
    if (location.state && location.state.vehicle) {
      setVehicle(location.state.vehicle);
    } else {
      // If no vehicle data, redirect back to home
      navigate('/');
    }
  }, [navigate, location]);

  // Calculate number of days
  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 0;
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const diffTime = Math.abs(returnD - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!vehicle) return 0;
    const days = calculateDays();
    return days * vehicle.pricePerDay;
  };

  // Validate form
  const validateForm = () => {
    if (!pickupDate) {
      setError('Please select a pickup date');
      return false;
    }
    if (!returnDate) {
      setError('Please select a return date');
      return false;
    }

    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);

    if (returnD <= pickup) {
      setError('Return date must be after pickup date');
      return false;
    }

    return true;
  };

  // Handle booking submission
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const bookingData = {
        startDate: pickupDate,
        endDate: returnDate,
        numberOfDays: calculateDays(),
        totalPrice: calculateTotalPrice(),
        vehicleId: vehicle.id,
        userId: user.id,
        };

      const bookingResponse = await createBooking(user.id, vehicle.id, bookingData);
      setSuccess(true);

      // Redirect to payment page after 1.5 seconds with booking data
      setTimeout(() => {
        navigate('/payment', {
          state: {
            booking: {
              ...bookingResponse,
              userName: user.name,
              userEmail: user.email,
              vehicleName: vehicle.name,
            },
          },
        });
      }, 1500);
    } catch (err) {
      console.error('Booking failed:', err);
      setError(
        err.response?.data?.message ||
          'Booking failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = () => {
    navigate('/');
  };

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();

  // Loading state
  if (!vehicle || !user) {
    return (
      <div className="booking-page">
        <Navbar />
        <div className="loading-container">
          <p>Loading booking details...</p>
        </div>
      </div>
    );
  }

  // Success state
  if (success) {
    return (
      <div className="booking-page">
        <Navbar />
        <div className="success-container">
          <div className="success-box">
            <div className="success-icon">✓</div>
            <h2>Booking Confirmed!</h2>
            <p>Your vehicle has been booked successfully.</p>
            <p className="redirect-message">
              Proceeding to payment in 1.5 seconds...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <Navbar />
      <div className="booking-container">
        {/* Vehicle Summary */}
        <div className="booking-summary">
          <div className="vehicle-summary-card">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.name}
              className="summary-vehicle-image"
            />
            <div className="summary-vehicle-info">
              <h3>{vehicle.name}</h3>
              <p className="vehicle-type">{vehicle.type}</p>
              <div className="price-info">
                <span className="price-label">Price per day:</span>
                <span className="price-amount">₹{vehicle.pricePerDay}</span>
              </div>
              {vehicle.location && (
                <div className="location-info">
                  <span className="location-icon">📍</span>
                  <span className="location-text">{vehicle.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="booking-form-section">
          <h2>Booking Details</h2>

          {error && <div className="error-alert">{error}</div>}

          <form className="booking-form" onSubmit={handleConfirmBooking}>
            {/* Pickup Date */}
            <div className="form-group">
              <label htmlFor="pickupDate">Pickup Date *</label>
              <input
                type="date"
                id="pickupDate"
                min={today}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                disabled={loading}
              />
            </div>

            {/* Return Date */}
            <div className="form-group">
              <label htmlFor="returnDate">Return Date *</label>
              <input
                type="date"
                id="returnDate"
                min={pickupDate || today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                disabled={loading}
              />
            </div>

            {/* Number of Days */}
            {pickupDate && returnDate && (
              <div className="form-group">
                <label>Number of Days</label>
                <div className="days-display">{calculateDays()} days</div>
              </div>
            )}

            {/* Total Price */}
            {pickupDate && returnDate && (
              <div className="form-group total-price-group">
                <label>Total Price</label>
                <div className="total-price-display">
                  ₹{calculateTotalPrice().toLocaleString('en-IN')}
                </div>
              </div>
            )}

            {/* User Info */}
            <div className="user-info-section">
              <h4>Your Information</h4>
              <div className="user-info-item">
                <span className="label">Name:</span>
                <span className="value">{user.name}</span>
              </div>
              <div className="user-info-item">
                <span className="label">Email:</span>
                <span className="value">{user.email}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="button-group">
              <button
                type="button"
                className="cancel-btn"
                onClick={handleCancelBooking}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="confirm-btn"
                disabled={loading || !pickupDate || !returnDate}
              >
                {loading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
