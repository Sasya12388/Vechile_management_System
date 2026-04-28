import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import { processPayment } from '../services/paymentService';
import './Payment.css';

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get booking data from navigation state
  const booking = location.state?.booking;

  // Redirect if no booking data
  if (!booking) {
    return (
      <div className="payment-page">
        <Navbar />
        <div className="payment-container">
          <div className="no-booking-message">
            <div className="error-icon">⚠️</div>
            <h2>No Booking Found</h2>
            <p>Please complete a booking first before proceeding to payment.</p>
            <button
              className="go-back-btn"
              onClick={() => navigate('/my-bookings')}
            >
              Go to My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle payment submission
  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const paymentData = {
        amount: booking.totalPrice || 0,
        paymentMethod: paymentMethod,
        status: 'PAID',
      };

      await processPayment(booking.id, paymentData);
      setSuccess(true);

      // Redirect to my-bookings after 2.5 seconds
      setTimeout(() => {
        navigate('/my-bookings');
      }, 2500);
    } catch (err) {
      console.error('Payment failed:', err);
      setError(
        err.response?.data?.message ||
          'Payment processing failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    navigate('/my-bookings');
  };

  // Format date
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

  // Success state
  if (success) {
    return (
      <div className="payment-page">
        <Navbar />
        <div className="payment-container">
          <div className="success-container">
            <div className="success-box">
              <div className="success-icon">✓</div>
              <h2>Payment Successful!</h2>
              <p>Your payment has been processed successfully.</p>
              <p className="booking-id-info">Booking ID: #{booking.id}</p>
              <p className="redirect-message">
                Redirecting to My Bookings in 2.5 seconds...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <Navbar />
      <main className="payment-container">
        <div className="payment-wrapper">
          {/* Payment Header */}
          <div className="payment-header">
            <h1>Complete Payment</h1>
            <p>Review and confirm your payment details</p>
          </div>

          {/* Payment Content */}
          <div className="payment-content">
            {/* Booking Details Section */}
            <section className="booking-details-section">
              <h2>Booking Details</h2>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Booking ID</span>
                  <span className="detail-value">#{booking.id}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Vehicle</span>
                  <span className="detail-value">
                    {booking.vehicleName || 'Vehicle'}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Pickup Date</span>
                  <span className="detail-value">
                    {formatDate(booking.startDate || booking.pickupDate)}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Return Date</span>
                  <span className="detail-value">
                    {formatDate(booking.endDate || booking.returnDate)}
                  </span>
                </div>
              </div>
            </section>

            {/* User Details Section */}
            <section className="user-details-section">
              <h2>Your Details</h2>
              <div className="user-info">
                <div className="info-row">
                  <span className="info-label">Name</span>
                  <span className="info-value">{booking.userName || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <span className="info-value">{booking.userEmail || 'N/A'}</span>
                </div>
              </div>
            </section>

            {/* Amount Section */}
            <section className="amount-section">
              <div className="amount-card">
                <div className="amount-label">Amount to Pay</div>
                <div className="amount-value">
                  ₹{booking.totalPrice ? booking.totalPrice.toLocaleString('en-IN') : '0'}
                </div>
              </div>
            </section>

            {/* Payment Method Selection */}
            <section className="payment-method-section">
              <h2>Select Payment Method</h2>
              <div className="payment-methods">
                <label className="payment-method-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === 'UPI'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={loading}
                  />
                  <span className="method-icon">📱</span>
                  <span className="method-name">UPI</span>
                  <span className="method-desc">Google Pay, PhonePe, Paytm</span>
                </label>

                <label className="payment-method-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    checked={paymentMethod === 'CARD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={loading}
                  />
                  <span className="method-icon">💳</span>
                  <span className="method-name">Credit/Debit Card</span>
                  <span className="method-desc">Visa, Mastercard, RuPay</span>
                </label>

                <label className="payment-method-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CASH"
                    checked={paymentMethod === 'CASH'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={loading}
                  />
                  <span className="method-icon">💵</span>
                  <span className="method-name">Cash on Delivery</span>
                  <span className="method-desc">Pay on pickup</span>
                </label>
              </div>
            </section>

            {/* Error Message */}
            {error && (
              <div className="error-alert">
                <span className="error-icon">❌</span>
                <span>{error}</span>
              </div>
            )}

            {/* Payment Form */}
            <form className="payment-form" onSubmit={handlePayment}>
              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pay-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner">⟳</span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <span className="pay-icon">💰</span>
                      Pay Now
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Terms */}
            <div className="payment-terms">
              <p>
                By proceeding, you agree to our{' '}
                <span className="link">Terms & Conditions</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="payment-footer">
        <p>&copy; 2024 DriveEase. All rights reserved.</p>
      </footer>
    </div>
  );
}
