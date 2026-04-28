import api from './api';

export const createBooking = async (userId, vehicleId, bookingData) => {
  try {
    const response = await api.post(
      `/bookings/${userId}/${vehicleId}`,
      bookingData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
};

export const getUserBookings = async (userId) => {
  try {
    const response = await api.get(`/bookings/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    throw error;
  }
};

export const getBookingStats = async (userId) => {
  try {
    const bookings = await getUserBookings(userId);
    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(
      (booking) => booking.status === 'CONFIRMED' || booking.status === 'PENDING'
    ).length;
    return {
      totalBookings,
      activeBookings,
    };
  } catch (error) {
    console.error('Error calculating booking stats:', error);
    return { totalBookings: 0, activeBookings: 0 };
  }
};

export const updateBookingStatus = async (bookingId, status) => {
  try {
    const response = await api.put(
      `/bookings/${bookingId}/status?status=${status}`
    );
    return response.data;
  } catch (error) {
    console.error(`Error updating booking status to ${status}:`, error);
    throw error;
  }
};
