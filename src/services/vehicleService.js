import api from './api';

export const getAvailableVehicles = async () => {
  try {
    const response = await api.get('/vehicles');
    // Filter for AVAILABLE vehicles only
    return response.data.filter((vehicle) => vehicle.status === 'AVAILABLE');
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    throw error;
  }
};

export const bookVehicle = async (vehicleId, bookingData) => {
  try {
    const response = await api.post(`/vehicles/${vehicleId}/book`, bookingData);
    return response.data;
  } catch (error) {
    console.error('Error booking vehicle:', error);
    throw error;
  }
};

export const getVehicleById = async (id) => {
  try {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching vehicle with id ${id}:`, error);
    throw error;
  }
};
