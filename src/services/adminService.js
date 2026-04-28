import api from './api';

// USERS MANAGEMENT
export const getAdminUsers = async () => {
  try {
    const response = await api.get('/admin/users');
    return response.data || [];
  } catch (error) {
    console.error('Error fetching admin users:', error);
    throw error;
  }
};

export const deleteAdminUser = async (userId) => {
  try {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw error;
  }
};

// VEHICLES MANAGEMENT
export const getAdminVehicles = async () => {
  try {
    const response = await api.get('/admin/vehicles');
    return response.data || [];
  } catch (error) {
    console.error('Error fetching admin vehicles:', error);
    throw error;
  }
};

export const createAdminVehicle = async (vehicleData) => {
  try {
    const response = await api.post('/admin/vehicles', vehicleData);
    return response.data;
  } catch (error) {
    console.error('Error creating vehicle:', error);
    throw error;
  }
};

export const deleteAdminVehicle = async (vehicleId) => {
  try {
    const response = await api.delete(`/admin/vehicles/${vehicleId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting vehicle ${vehicleId}:`, error);
    throw error;
  }
};

// BOOKINGS MANAGEMENT
export const getAdminBookings = async () => {
  try {
    const response = await api.get('/admin/bookings');
    return response.data || [];
  } catch (error) {
    console.error('Error fetching admin bookings:', error);
    throw error;
  }
};

export const updateAdminBookingStatus = async (bookingId, status) => {
  try {
    const response = await api.put(`/admin/bookings/${bookingId}/${status}`);
    return response.data;
  } catch (error) {
    console.error(`Error updating booking ${bookingId} status to ${status}:`, error);
    throw error;
  }
};

// DRIVERS MANAGEMENT
export const getAdminDrivers = async () => {
  try {
    const response = await api.get('/admin/drivers');
    return response.data || [];
  } catch (error) {
    console.error('Error fetching admin drivers:', error);
    throw error;
  }
};

export const blockAdminDriver = async (driverId) => {
  try {
    const response = await api.put(`/admin/drivers/block/${driverId}`);
    return response.data;
  } catch (error) {
    console.error(`Error blocking driver ${driverId}:`, error);
    throw error;
  }
};

export const createAdminDriver = async (driverData) => {
  try {
    const response = await api.post('/admin/drivers', driverData);
    return response.data;
  } catch (error) {
    console.error('Error creating driver:', error);
    throw error;
  }
};
