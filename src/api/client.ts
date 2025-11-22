import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'sonner';

// Configuración base del cliente API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - agregar tokens, logging, etc.
apiClient.interceptors.request.use(
  (config) => {
    // Aquí puedes agregar tokens de autenticación en el futuro
    // const token = localStorage.getItem('authToken');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    
    console.log(`🔵 [API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data);
    return config;
  },
  (error) => {
    console.error('❌ [API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - manejo de errores global
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`🟢 [API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    return response;
  },
  (error: AxiosError) => {
    // Manejo de errores centralizado
    const errorMessage = getErrorMessage(error);
    
    console.error('❌ [API Error]', {
      url: error.config?.url,
      status: error.response?.status,
      message: errorMessage,
      data: error.response?.data,
    });

    // No mostrar toast para errores 404 (pueden ser esperados)
    if (error.response?.status !== 404) {
      // Comentar esta línea si quieres manejar los errores manualmente en cada componente
      // toast.error(errorMessage);
    }

    return Promise.reject(error);
  }
);

// Helper para extraer mensajes de error legibles
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: string; message?: string }>;
    
    // Error del servidor con mensaje
    if (axiosError.response?.data?.error) {
      return axiosError.response.data.error;
    }
    
    if (axiosError.response?.data?.message) {
      return axiosError.response.data.message;
    }

    // Errores de red
    if (axiosError.code === 'ECONNABORTED') {
      return 'La solicitud tardó demasiado tiempo. Por favor intenta nuevamente.';
    }
    
    if (axiosError.code === 'ERR_NETWORK') {
      return 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
    }

    // Errores HTTP estándar
    switch (axiosError.response?.status) {
      case 400:
        return 'Solicitud inválida. Verifica los datos ingresados.';
      case 401:
        return 'No autorizado. Por favor inicia sesión.';
      case 403:
        return 'No tienes permisos para realizar esta acción.';
      case 404:
        return 'No se encontró el recurso solicitado.';
      case 409:
        return 'Conflicto: el recurso ya existe o hay datos duplicados.';
      case 422:
        return 'Los datos proporcionados no son válidos.';
      case 500:
        return 'Error interno del servidor. Por favor intenta más tarde.';
      case 503:
        return 'Servicio no disponible. Por favor intenta más tarde.';
      default:
        return axiosError.message || 'Ocurrió un error inesperado.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocurrió un error inesperado. Por favor intenta nuevamente.';
};

// Helper para manejar errores con toast
export const handleApiError = (error: unknown, customMessage?: string) => {
  const message = customMessage || getErrorMessage(error);
  toast.error(message);
  console.error('API Error:', error);
};

// Helper para retry con exponential backoff
export const retryRequest = async <T>(
  requestFn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> => {
  let lastError: unknown;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      
      // No reintentar para errores del cliente (4xx)
      if (axios.isAxiosError(error) && error.response?.status && error.response.status < 500) {
        throw error;
      }
      
      // Esperar antes de reintentar (exponential backoff)
      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.log(`⏳ Reintentando en ${delay}ms... (intento ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
};

export default apiClient;
