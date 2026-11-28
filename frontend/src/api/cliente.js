/**
 * Cliente HTTP con Axios: una sola instancia configurada para toda la aplicación.
 */
import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const cliente = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Interceptor de respuesta: convierte cualquier error en un mensaje entendible para el usuario
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const mensaje =
      error.response?.data?.error ??
      (error.code === 'ECONNABORTED'
        ? 'La tienda tardó demasiado en responder. Intenta de nuevo.'
        : 'No pudimos conectarnos con la tienda. Revisa tu conexión.');
    return Promise.reject(Object.assign(new Error(mensaje), { estado: error.response?.status, detalles: error.response?.data?.detalles }));
  }
);
