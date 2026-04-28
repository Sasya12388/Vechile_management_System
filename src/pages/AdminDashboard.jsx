import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getCurrentUser, isUserLoggedIn } from '../services/authService';
import {
  getAdminUsers,
  deleteAdminUser,
  getAdminVehicles,
  createAdminVehicle,
  deleteAdminVehicle,
  getAdminBookings,
  updateAdminBookingStatus,
  getAdminDrivers,
  blockAdminDriver,
  createAdminDriver,
} from '../services/adminService';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Users state
  const [users, setUsers] = useState([]);

  // Vehicles state
  const [vehicles, setVehicles] = useState([]);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [vehicleFormData, setVehicleFormData] = useState({
    make: '',
    model: '',
    year: '',
    licensePlate: '',
    pricePerDay: '',
    status: 'AVAILABLE',
  });

  // Bookings state
  const [bookings, setBookings] = useState([]);

  // Drivers state
  const [drivers, setDrivers] = useState([]);
  const [showDriverForm, setShowDriverForm] = useState(false);
  const [driverFormData, setDriverFormData] = useState({
    name: '',
    licenseNumber: '',
    phoneNumber: '',
    status: 'ACTIVE',
  });

  // Check admin access on mount
  useEffect(() => {
    const checkAdminAccess = () => {
      if (!isUserLoggedIn()) {
        navigate('/login');
        return;
      }

      const currentUser = getCurrentUser();
      setUser(currentUser);

      if (!currentUser || currentUser.role !== 'ADMIN') {
        navigate('/');
        return;
      }
    };

    checkAdminAccess();
  }, [navigate]);

  // Load data when tab changes
  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;

    const loadTabData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (activeTab === 'users') {
          const data = await getAdminUsers();
          setUsers(data || []);
        } else if (activeTab === 'vehicles') {
          const data = await getAdminVehicles();
          setVehicles(data || []);
        } else if (activeTab === 'bookings') {
          const data = await getAdminBookings();
          setBookings(data || []);
        } else if (activeTab === 'drivers') {
          const data = await getAdminDrivers();
          setDrivers(data || []);
        }
      } catch (err) {
        setError(`Failed to load ${activeTab} data. Please try again.`);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadTabData();
  }, [activeTab, user]);

  // Show success message
  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // ===== USERS MANAGEMENT =====
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      setLoading(true);
      await deleteAdminUser(userId);
      setUsers(users.filter((u) => u.id !== userId));
      showSuccess('User deleted successfully!');
    } catch (err) {
      setError('Failed to delete user. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== VEHICLES MANAGEMENT =====
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    if (!vehicleFormData.make || !vehicleFormData.model || !vehicleFormData.pricePerDay) {
      setError('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      const newVehicle = await createAdminVehicle(vehicleFormData);
      setVehicles([...vehicles, newVehicle]);
      setVehicleFormData({
        make: '',
        model: '',
        year: '',
        licensePlate: '',
        pricePerDay: '',
        status: 'AVAILABLE',
      });
      setShowVehicleForm(false);
      showSuccess('Vehicle added successfully!');
    } catch (err) {
      setError('Failed to create vehicle. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      setLoading(true);
      await deleteAdminVehicle(vehicleId);
      setVehicles(vehicles.filter((v) => v.id !== vehicleId));
      showSuccess('Vehicle deleted successfully!');
    } catch (err) {
      setError('Failed to delete vehicle. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== BOOKINGS MANAGEMENT =====
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      setLoading(true);
      await updateAdminBookingStatus(bookingId, newStatus);
      setBookings(
        bookings.map((b) =>
          b.id === bookingId ? { ...b, status: newStatus } : b
        )
      );
      showSuccess(`Booking status updated to ${newStatus}!`);
    } catch (err) {
      setError('Failed to update booking status. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== DRIVERS MANAGEMENT =====
  const handleCreateDriver = async (e) => {
    e.preventDefault();
    if (!driverFormData.name || !driverFormData.licenseNumber) {
      setError('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      const newDriver = await createAdminDriver(driverFormData);
      setDrivers([...drivers, newDriver]);
      setDriverFormData({
        name: '',
        licenseNumber: '',
        phoneNumber: '',
        status: 'ACTIVE',
      });
      setShowDriverForm(false);
      showSuccess('Driver added successfully!');
    } catch (err) {
      setError('Failed to create driver. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockDriver = async (driverId) => {
    if (!window.confirm('Are you sure you want to block this driver?')) return;

    try {
      setLoading(true);
      await blockAdminDriver(driverId);
      setDrivers(
        drivers.map((d) =>
          d.id === driverId ? { ...d, status: 'BLOCKED' } : d
        )
      );
      showSuccess('Driver blocked successfully!');
    } catch (err) {
      setError('Failed to block driver. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="admin-dashboard">
      <Navbar />
      {/* Header */}
      <div className="admin-header">
        <div className="header-content">
          <h1>👨‍💼 Admin Dashboard</h1>
          <p>Manage users, vehicles, bookings, and drivers</p>
        </div>
        <button className="back-home-btn" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
      </div>

      {/* Main Content */}
      <div className="admin-main">
        {/* Sidebar Navigation */}
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            <button
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Users
            </button>
            <button
              className={`nav-item ${activeTab === 'vehicles' ? 'active' : ''}`}
              onClick={() => setActiveTab('vehicles')}
            >
              🚗 Vehicles
            </button>
            <button
              className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              📅 Bookings
            </button>
            <button
              className={`nav-item ${activeTab === 'drivers' ? 'active' : ''}`}
              onClick={() => setActiveTab('drivers')}
            >
              🚕 Drivers
            </button>
          </nav>
        </aside>

        {/* Content Area */}
        <div className="admin-content">
          {/* Error Message */}
          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError(null)}>✕</button>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="success-banner">
              <span>✓ {successMessage}</span>
            </div>
          )}

          {/* Loading State */}
          {loading && <div className="loading-spinner">Loading...</div>}

          {/* USERS TAB */}
          {activeTab === 'users' && !loading && (
            <div className="tab-content">
              <h2>Users Management</h2>
              {users && users.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.id}</td>
                          <td>{u.name || 'N/A'}</td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`role-badge role-${u.role?.toLowerCase()}`}>
                              {u.role || 'USER'}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge status-${u.status?.toLowerCase()}`}>
                              {u.status || 'ACTIVE'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn-delete"
                              onClick={() => handleDeleteUser(u.id)}
                              disabled={loading}
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No users found</p>
                </div>
              )}
            </div>
          )}

          {/* VEHICLES TAB */}
          {activeTab === 'vehicles' && !loading && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>Vehicles Management</h2>
                <button
                  className="btn-primary"
                  onClick={() => setShowVehicleForm(!showVehicleForm)}
                >
                  {showVehicleForm ? '✕ Cancel' : '+ Add Vehicle'}
                </button>
              </div>

              {showVehicleForm && (
                <form className="form-container" onSubmit={handleCreateVehicle}>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Make"
                      value={vehicleFormData.make}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          make: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="text"
                      placeholder="Model"
                      value={vehicleFormData.model}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          model: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="number"
                      placeholder="Year"
                      value={vehicleFormData.year}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          year: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="License Plate"
                      value={vehicleFormData.licensePlate}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          licensePlate: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Price Per Day"
                      value={vehicleFormData.pricePerDay}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          pricePerDay: e.target.value,
                        })
                      }
                      required
                    />
                    <select
                      value={vehicleFormData.status}
                      onChange={(e) =>
                        setVehicleFormData({
                          ...vehicleFormData,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="AVAILABLE">Available</option>
                      <option value="BOOKED">Booked</option>
                      <option value="MAINTENANCE">Maintenance</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-success" disabled={loading}>
                    Save Vehicle
                  </button>
                </form>
              )}

              {vehicles && vehicles.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Make</th>
                        <th>Model</th>
                        <th>Year</th>
                        <th>License Plate</th>
                        <th>Price/Day</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicles.map((v) => (
                        <tr key={v.id}>
                          <td>{v.id}</td>
                          <td>{v.make}</td>
                          <td>{v.model}</td>
                          <td>{v.year || 'N/A'}</td>
                          <td>{v.licensePlate || 'N/A'}</td>
                          <td>${v.pricePerDay?.toFixed(2) || 'N/A'}</td>
                          <td>
                            <span className={`status-badge status-${v.status?.toLowerCase()}`}>
                              {v.status || 'AVAILABLE'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn-delete"
                              onClick={() => handleDeleteVehicle(v.id)}
                              disabled={loading}
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No vehicles found</p>
                </div>
              )}
            </div>
          )}

          {/* BOOKINGS TAB */}
          {activeTab === 'bookings' && !loading && (
            <div className="tab-content">
              <h2>Bookings Management</h2>
              {bookings && bookings.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Vehicle</th>
                        <th>From Date</th>
                        <th>To Date</th>
                        <th>Total Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td>{b.id}</td>
                          <td>{b.userName || 'N/A'}</td>
                          <td>{b.vehicleDetails || 'N/A'}</td>
                          <td>{b.startDate ? new Date(b.startDate).toLocaleDateString() : 'N/A'}</td>
                          <td>{b.endDate ? new Date(b.endDate).toLocaleDateString() : 'N/A'}</td>
                          <td>${b.totalPrice?.toFixed(2) || '0.00'}</td>
                          <td>
                            <span className={`status-badge status-${b.status?.toLowerCase()}`}>
                              {b.status || 'PENDING'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              {b.status !== 'CONFIRMED' && (
                                <button
                                  className="btn-success"
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CONFIRMED')}
                                  disabled={loading}
                                >
                                  ✓ Confirm
                                </button>
                              )}
                              {b.status !== 'CANCELLED' && (
                                <button
                                  className="btn-delete"
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CANCELLED')}
                                  disabled={loading}
                                >
                                  ✕ Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No bookings found</p>
                </div>
              )}
            </div>
          )}

          {/* DRIVERS TAB */}
          {activeTab === 'drivers' && !loading && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>Drivers Management</h2>
                <button
                  className="btn-primary"
                  onClick={() => setShowDriverForm(!showDriverForm)}
                >
                  {showDriverForm ? '✕ Cancel' : '+ Add Driver'}
                </button>
              </div>

              {showDriverForm && (
                <form className="form-container" onSubmit={handleCreateDriver}>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={driverFormData.name}
                      onChange={(e) =>
                        setDriverFormData({
                          ...driverFormData,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="text"
                      placeholder="License Number"
                      value={driverFormData.licenseNumber}
                      onChange={(e) =>
                        setDriverFormData({
                          ...driverFormData,
                          licenseNumber: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={driverFormData.phoneNumber}
                      onChange={(e) =>
                        setDriverFormData({
                          ...driverFormData,
                          phoneNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                  <button type="submit" className="btn-success" disabled={loading}>
                    Save Driver
                  </button>
                </form>
              )}

              {drivers && drivers.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>License Number</th>
                        <th>Phone Number</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drivers.map((d) => (
                        <tr key={d.id}>
                          <td>{d.id}</td>
                          <td>{d.name}</td>
                          <td>{d.licenseNumber}</td>
                          <td>{d.phoneNumber || 'N/A'}</td>
                          <td>
                            <span className={`status-badge status-${d.status?.toLowerCase()}`}>
                              {d.status || 'ACTIVE'}
                            </span>
                          </td>
                          <td>
                            {d.status !== 'BLOCKED' && (
                              <button
                                className="btn-delete"
                                onClick={() => handleBlockDriver(d.id)}
                                disabled={loading}
                              >
                                🚫 Block
                              </button>
                            )}
                            {d.status === 'BLOCKED' && (
                              <span className="status-badge status-blocked">Blocked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No drivers found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
