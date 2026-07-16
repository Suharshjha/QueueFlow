import client from './client';

export const authAPI = {
  login: (credentials) => client.post('/auth/login', credentials),
  signup: (userData) => client.post('/auth/signup', userData),
  logout: () => client.post('/auth/logout'),
  getMe: () => client.get('/auth/me'),
};

export const queueAPI = {
  getQueues: (params) => client.get('/queues', { params }),
  getQueue: (id) => client.get(`/queues/${id}`),
  createQueue: (data) => client.post('/queues', data),
  updateQueue: (id, data) => client.put(`/queues/${id}`, data),
  deleteQueue: (id) => client.delete(`/queues/${id}`),
  getMetrics: (id) => client.get(`/queues/${id}/metrics`),
};

export const tokenAPI = {
  addToken: (data) => client.post('/tokens', data),
  getQueueTokens: (queueId, params) => client.get(`/tokens/queue/${queueId}`, { params }),
  serveNextToken: (queueId) => client.post('/tokens/serve', { queueId }),
  cancelToken: (id) => client.post(`/tokens/${id}/cancel`),
  moveTokenUp: (id) => client.post(`/tokens/${id}/up`),
  moveTokenDown: (id) => client.post(`/tokens/${id}/down`),
};
