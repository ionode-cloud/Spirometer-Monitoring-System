import api from './api';

export const recordReading = async (payload) => {
  const { data } = await api.post('/spirometer/readings', payload);
  return data;
};

export const fetchReadings = async (params = {}) => {
  const { data } = await api.get('/spirometer/readings', { params });
  return data;
};

export const fetchLatestReading = async () => {
  const { data } = await api.get('/spirometer/latest');
  return data;
};

export const fetchAnalysis = async () => {
  const { data } = await api.get('/spirometer/analysis');
  return data;
};

export const fetchSensorStatus = async () => {
  const { data } = await api.get('/sensor/status');
  return data;
};

export const updateSensorStatus = async (active) => {
  const { data } = await api.post('/sensor/status', { active });
  return data;
};
