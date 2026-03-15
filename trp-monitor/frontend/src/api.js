import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const getDashboardStats    = () => API.get('/dashboard/stats');
export const getTRPData           = () => API.get('/dashboard/trp');
export const getHourlyData        = () => API.get('/dashboard/hourly');
export const getLocations         = () => API.get('/dashboard/locations');

export const getDevices           = () => API.get('/devices');
export const addDevice            = (data) => API.post('/devices', data);
export const deleteDevice         = (id)   => API.delete(`/devices/${id}`);

export const getChannels          = () => API.get('/channels');
export const addChannel           = (data) => API.post('/channels', data);
export const deleteChannel        = (id)   => API.delete(`/channels/${id}`);

export const getViewings          = (params) => API.get('/viewings', { params });
export const seedData             = () => API.post('/viewings/seed');

export default API;