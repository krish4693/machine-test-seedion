import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

// Create axios instance with configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for file uploads
  headers: {
    'Accept': 'application/json',
  }
})

// Request interceptor for logging (development only)
if (import.meta.env.DEV) {
  api.interceptors.request.use(
    (config) => {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
      return config
    },
    (error) => {
      console.error('❌ API Request Error:', error)
      return Promise.reject(error)
    }
  )
}

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    }
    return response
  },
  (error) => {
    if (import.meta.env.DEV) {
      console.error(`❌ API Error: ${error.response?.status || 'Network'} ${error.config?.url}`)
    }
    
    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        message: 'Network error. Please check your connection and try again.',
        type: 'network'
      })
    }
    
    // Handle timeout errors
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({
        message: 'Request timeout. Please try again.',
        type: 'timeout'
      })
    }
    
    // Return structured error from server response
    const errorData = error.response.data || {}
    return Promise.reject({
      message: errorData.message || 'An unexpected error occurred',
      error: errorData.error,
      status: error.response.status,
      type: 'server'
    })
  }
)

/**
 * Upload XML file to the server
 * @param {File} file - The XML file to upload
 * @returns {Promise<Object>} Response data from server
 */
export const uploadXML = async (file) => {
  // Validate file before upload
  if (!file) {
    throw { message: 'No file selected', type: 'validation' }
  }
  
  if (!file.name.toLowerCase().endsWith('.xml')) {
    throw { message: 'Please select a valid XML file', type: 'validation' }
  }
  
  if (file.size > 10 * 1024 * 1024) { // 10MB limit
    throw { message: 'File size must be less than 10MB', type: 'validation' }
  }

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await api.post('/upload-xml', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Track upload progress (can be used for progress bars)
      onUploadProgress: (progressEvent) => {
        if (import.meta.env.DEV && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          console.log(`📤 Upload Progress: ${percentCompleted}%`)
        }
      }
    })
    
    return response.data
  } catch (error) {
    // Re-throw the error as it's already processed by the interceptor
    throw error
  }
}

/**
 * Confirm update of existing person record
 * @param {string} personId - ID of the person to update
 * @param {Object} personData - New person data
 * @returns {Promise<Object>} Response data from server
 */
export const confirmUpdate = async (personId, personData) => {
  // Validate inputs
  if (!personId) {
    throw { message: 'Person ID is required', type: 'validation' }
  }
  
  if (!personData) {
    throw { message: 'Person data is required', type: 'validation' }
  }

  try {
    const response = await api.post('/confirm-update', {
      personId,
      personData
    })
    
    return response.data
  } catch (error) {
    // Re-throw the error as it's already processed by the interceptor
    throw error
  }
}

/**
 * Test API connection
 * @returns {Promise<Object>} Health check response
 */
export const testConnection = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/health`, {
      timeout: 5000
    })
    return response.data
  } catch (error) {
    throw {
      message: 'Unable to connect to server',
      type: 'connection'
    }
  }
}

export default api