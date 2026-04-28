import api from './api';

export const processPayment = async (bookingId, paymentData) => {
  try {
    const response = await api.post(
      `/payments/${bookingId}`,
      paymentData
    );
    return response.data;
  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
};

export const getPaymentStatus = async (bookingId) => {
  try {
    const response = await api.get(`/payments/${bookingId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching payment status:', error);
    throw error;
  }
};
