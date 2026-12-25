import axios from 'axios';
export default axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', withCredentials: true });
export const message = (e) => e.response?.data?.message || 'Cannot reach the server';
