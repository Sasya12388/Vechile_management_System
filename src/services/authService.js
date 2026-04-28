import api from './api';

export const loginUser = async (email, password) => {
  try {
    const response = await api.post('/users/login', {
      email,
      password,
    });
    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

export const registerUser = async (registrationData) => {
  try {
    const response = await api.post('/users/register', registrationData);
    return response.data;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

export const logoutUser = () => {
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const isUserLoggedIn = () => {
  return localStorage.getItem('user') !== null;
};
