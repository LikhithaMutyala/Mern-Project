import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ems_token');
      localStorage.removeItem('ems_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  registerManager:  (d) => api.post('/auth/register/manager', d),
  registerEmployee: (d) => api.post('/auth/register/employee', d),
  login:            (d) => api.post('/auth/login', d),
  me:               ()  => api.get('/auth/me'),
  changePassword:   (d) => api.put('/auth/change-password', d),
};

export const employeeAPI = {
  getAll:  ()       => api.get('/employees'),
  getMe:   ()       => api.get('/employees/me'),
  getOne:  (id)     => api.get(`/employees/${id}`),
  create:  (d)      => api.post('/employees', d),
  update:  (id, d)  => api.put(`/employees/${id}`, d),
  delete:  (id)     => api.delete(`/employees/${id}`),
};

export const salaryAPI = {
  getAll:   ()       => api.get('/salary'),
  getByEmp: (id)     => api.get(`/salary/employee/${id}`),
  create:   (d)      => api.post('/salary', d),
  update:   (id, d)  => api.put(`/salary/${id}`, d),
  delete:   (id)     => api.delete(`/salary/${id}`),
};

export const attendanceAPI = {
  getAll:   ()       => api.get('/attendance'),
  getByEmp: (id)     => api.get(`/attendance/employee/${id}`),
  create:   (d)      => api.post('/attendance', d),
  update:   (id, d)  => api.put(`/attendance/${id}`, d),
  delete:   (id)     => api.delete(`/attendance/${id}`),
};

export default api;
