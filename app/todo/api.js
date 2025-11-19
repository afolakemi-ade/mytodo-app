import axios from 'axios';

const api = axios.create({
  baseURL:
    "https://node-task-production.up.railway.app",
  headers: {
    "Content-Type": "application/json",
  },
});
export default api;
