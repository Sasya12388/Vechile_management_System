import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { isUserLoggedIn, getCurrentUser, logoutUser } from '../services/authService';
import './Navbar.css';

export default function Navbar({ selectedLocation = '', onLocationSelect, onHomeClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const locations = [
    'Hyderabad',
    'Bangalore',
    'Chennai',
    'Mumbai',
    'Delhi',
    'Pune',
    'Kolkata',
    'Ahmedabad',
    'Jaipur',
    'Goa'
  ];

  // Hide navbar on login and register pages
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const loggedIn = isUserLoggedIn();
  const currentUser = loggedIn ? getCurrentUser() : null;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    setIsOpen(false);
    navigate('/login');
  };

  const handleLocationSelect = (locationName) => {
    if (onLocationSelect) {
      onLocationSelect(locationName);
    }
    setIsOpen(false);
    console.log('Selected Location:', locationName);
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        DriveEase
      </Link>

      <div className="nav-links">
        <Link to="/" className="nav-item" onClick={() => {
          if (onHomeClick) {
            onHomeClick();
          }
        }}>
          Home
        </Link>

        <div className="nav-item location-dropdown" ref={dropdownRef}>
          <span onClick={() => setIsOpen(!isOpen)} className="location-toggle">
            Location{selectedLocation ? `: ${selectedLocation}` : ''}
          </span>
          {isOpen && (
            <div className="dropdown-menu">
              {locations.map((loc, index) => (
                <div
                  key={index}
                  className="dropdown-item"
                  onClick={() => handleLocationSelect(loc)}
                >
                  {loc}
                </div>
              ))}
            </div>
          )}
        </div>

        {loggedIn ? (
          <>
            <Link to="/dashboard" className="nav-item">
              Dashboard
            </Link>

            <Link to="/mybookings" className="nav-item">
              My Bookings
            </Link>

            <button onClick={handleLogout} className="nav-item nav-button">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-item">
              Login
            </Link>
            <Link to="/register" className="nav-item">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
