import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3007',
});

// Interceptor para injetar o token automaticamente em requisições futuras
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@EmpreLink:token'); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('🔐 Token injetado na requisição:', token.slice(0, 20) + '...');
  } else {
    console.warn('⚠️ Nenhum token encontrado no localStorage');
  }
  return config;
});

export default api;