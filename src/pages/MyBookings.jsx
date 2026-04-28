import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getCurrentUser, isUserLoggedIn } from '../services/authService';
import { getUserBookings, updateBookingStatus } from '../services/bookingService';
import './MyBookings.css';

export default function MyBookings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingBookingId, setCancellingBookingId] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(null);

  useEffect(() => {
    // Redirect if not logged in
    if (!isUserLoggedIn()) {
      navigate('/login');
      return;
    }

    // Get logged-in user
    const currentUser = getCurrentUser();
    setUser(currentUser);

    // Fetch bookings
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const bookingsData = await getUserBookings(currentUser.id);
        setBookings(bookingsData || []);
        setError('');
      } catch (err) {
        console.error('Failed to fetch bookings:', err);
        setError('Failed to load bookings. Please try again later.');
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'status-confirmed';
      case 'PENDING':
        return 'status-pending';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  const formatDate = (dateString) => {
    try {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString || 'N/A';
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      setCancellingBookingId(bookingId);
      setCancelError('');
      setSuccessMessage('');
      
      await updateBookingStatus(bookingId, 'CANCELLED');
      
      // Update UI instantly by changing the booking status in state
      setBookings((prevBookings) =>
        prevBookings.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: 'CANCELLED' }
            : booking
        )
      );
      
      setSuccessMessage('Booking cancelled successfully ✓');
      setConfirmCancel(null);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      setCancelError('Failed to cancel booking. Please try again.');
    } finally {
      setCancellingBookingId(null);
    }
  };

  const handleCancelClick = (bookingId) => {
    setConfirmCancel(bookingId);
  };

  const handleConfirmCancel = () => {
    if (confirmCancel) {
      handleCancelBooking(confirmCancel);
    }
  };

  const handleCancelConfirm = () => {
    setConfirmCancel(null);
  };

  if (!user) {
    return (
      <div className="my-bookings-page">
        <Navbar />
        <div className="loading-message">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className="my-bookings-page">
      <Navbar />
      <main className="my-bookings-main">
        {/* Header with Navigation */}
        <section className="bookings-header">
          <div className="header-content">
            <div className="header-top">
              <button className="nav-btn back-home-btn" onClick={handleBackToHome} title="Go back to home">
                ← Home
              </button>
              <button className="nav-btn back-dashboard-btn" onClick={handleBackToDashboard} title="Go back to dashboard">
                ← Dashboard
              </button>
            </div>
            <h1>My Bookings</h1>
            <p>View and manage all your vehicle bookings</p>
          </div>
        </section>

        {/* Bookings Section */}
        <div className="bookings-container">
          {loading && (
            <div className="loading-message">
              <p>Loading your bookings...</p>
            </div>
          )}

          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          {!loading && bookings.length === 0 && !error && (
            <div className="no-bookings-message">
              <h3>No bookings yet</h3>
              <p>Explore our available vehicles and start your next adventure!</p>
              <div className="no-bookings-actions">
                <button
                  className="browse-vehicles-btn"
                  onClick={handleBackToHome}
                >
                  Browse Vehicles
                </button>
              </div>
            </div>
          )}

          {cancelError && (
            <div className="error-message">
              <p>{cancelError}</p>
            </div>
          )}

          {!loading && bookings.length > 0 && (
            <div className="bookings-list">
              {bookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-card-header">
                    <div className="vehicle-info">
                      <h3>
                        {booking.vehicleName || 'Vehicle Booking'}
                      </h3>
                      <span className="booking-id">Booking #{booking.id}</span>
                    </div>
                    <span
                      className={`status-badge ${getStatusBadgeClass(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="booking-card-body">
                    <div className="dates-row">
                      <div className="date-item">
                        <span className="label">Pickup Date</span>
                        <span className="value">
                          {formatDate(booking.startDate || booking.pickupDate)}
                        </span>
                      </div>
                      <div className="date-item">
                        <span className="label">Return Date</span>
                        <span className="value">
                          {formatDate(booking.endDate || booking.returnDate)}
                        </span>
                      </div>
                      <div className="date-item">
                        <span className="label">Total Price</span>
                        <span className="price-value">
                          ₹{booking.totalPrice ? booking.totalPrice.toLocaleString('en-IN') : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {(booking.specialRequests || booking.paymentStatus) && (
                      <div className="additional-info">
                        {booking.paymentStatus && (
                          <div className="info-item">
                            <span className="label">Payment Status:</span>
                            <span className="value">{booking.paymentStatus}</span>
                          </div>
                        )}
                        {booking.specialRequests && (
                          <div className="info-item">
                            <span className="label">Notes:</span>
                            <span className="value">{booking.specialRequests}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {booking.status === 'PENDING' && (
                    <div className="booking-card-footer">
                      <button
                        className="cancel-btn"
                        onClick={() => handleCancelClick(booking.id)}
                        disabled={cancellingBookingId === booking.id}
                      >
                        {cancellingBookingId === booking.id
                          ? 'Cancelling...'
                          : 'Cancel Booking'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confirmation Modal */}
        {confirmCancel && (
          <div className="modal-overlay">
            <div className="confirmation-modal">
              <div className="modal-header">
                <h2>Cancel Booking?</h2>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to cancel this booking?</p>
                <p className="modal-warning">
                  This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="modal-btn modal-cancel-btn"
                  onClick={handleCancelConfirm}
                >
                  Keep Booking
                </button>
                <button
                  className="modal-btn modal-confirm-btn"
                  onClick={handleConfirmCancel}
                  disabled={cancellingBookingId !== null}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="success-message">
            <span className="success-icon">✓</span>
            <span className="success-text">{successMessage}</span>
          </div>
        )}
      </main>

      <footer className="my-bookings-footer">
        <p>&copy; 2024 DriveEase. All rights reserved.</p>
      </footer>
    </div>
  );
}
