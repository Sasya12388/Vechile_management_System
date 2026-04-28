import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getCurrentUser, isUserLoggedIn } from '../services/authService';
import { getUserBookings } from '../services/bookingService';
import './UserDashboard.css';

export default function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalBookings: 0, activeBookings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const currentUser = getCurrentUser();

    if (!isUserLoggedIn() || !currentUser?.id) {
      navigate('/login');
      return;
    }

    setUser(currentUser);

    const fetchData = async () => {
      try {
        setLoading(true);

        const data = await getUserBookings(currentUser.id);

        setStats({
          totalBookings: data.length,
          activeBookings: data.filter(
            b => b.status === "PENDING" || b.status === "CONFIRMED"
          ).length
        });

      } catch (err) {
        console.error(err);
        setError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleBookVehicle = () => {
    navigate('/');
  };

  const handleMyBookings = () => {
    navigate('/mybookings');
  };

  if (!user) {
    return (
      <div className="dashboard-page">
        <Navbar />
        <div className="loading-message">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-main">

        {/* Welcome Section */}
        <section className="welcome-section">
          <h1>Welcome back, {user.name}!</h1>
          <p>Manage your bookings and find your perfect ride</p>
        </section>

        {/* User Info */}
        <div className="dashboard-container">
          <section className="user-info-card">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span>{user.role || 'USER'}</span>
          </section>

          {/* Stats */}
          <section className="stats-section">
            <h3>Your Booking Summary</h3>

            {error && <p>{error}</p>}

            {loading ? (
              <p>Loading...</p>
            ) : (
              <div className="stats-grid">
                <div>
                  <h4>Total Bookings</h4>
                  <p>{stats.totalBookings}</p>
                </div>

                <div>
                  <h4>Active Bookings</h4>
                  <p>{stats.activeBookings}</p>
                </div>
              </div>
            )}
          </section>

          {/* Actions */}
          <section className="actions-section">
            <button className="action-btn my-bookings-btn" onClick={handleMyBookings}>
              My Bookings
            </button>
            <button className="action-btn book-vehicle-btn" onClick={handleBookVehicle}>
              Book Vehicle
            </button>
          </section>

        </div>
      </main>

      <footer>
        <p>© 2024 DriveEase</p>
      </footer>
    </div>
  );
}