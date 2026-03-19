import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('invoiceza_token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

export const auth = {
  register: (data) => API.post('/auth/register', data),
  login:    (data) => API.post('/auth/login', data),
  me:       ()     => API.get('/auth/me'),
};

export const clients = {
  getAll:  ()             => API.get('/clients'),
  create:  (data)         => API.post('/clients', data),
  update:  (id, data)     => API.put('/clients/' + id, data),
  remove:  (id)           => API.delete('/clients/' + id),
};

export const invoices = {
  getAll:    (params)     => API.get('/invoices', { params }),
  getStats:  ()           => API.get('/invoices/stats'),
  getOne:    (id)         => API.get('/invoices/' + id),
  create:    (data)       => API.post('/invoices', data),
  update:    (id, data)   => API.put('/invoices/' + id, data),
  setStatus: (id, status) => API.patch('/invoices/' + id + '/status', { status }),
  remove:    (id)         => API.delete('/invoices/' + id),
};

export const quotes = {
  getAll:    ()           => API.get('/quotes'),
  getOne:    (id)         => API.get('/quotes/' + id),
  create:    (data)       => API.post('/quotes', data),
  setStatus: (id, status) => API.patch('/quotes/' + id + '/status', { status }),
  convert:   (id)         => API.post('/quotes/' + id + '/convert'),
  remove:    (id)         => API.delete('/quotes/' + id),
};

export const notifications = {
  getAll:      ()   => API.get('/notifications'),
  markRead:    (id) => API.patch('/notifications/' + id + '/read'),
  markAllRead: ()   => API.patch('/notifications/read-all'),
  remove:      (id) => API.delete('/notifications/' + id),
};

export default API;