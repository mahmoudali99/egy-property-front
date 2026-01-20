import axios from "axios";
import {
  SQLQuery,
  CreateSQLQueryRequest,
  UpdateSQLQueryRequest,
  RegisterData,
  RegisterResponse,
  ChatSummary,
  MessagesByPhoneResponse,
} from "../shared/types";

// https://pharmacy.dragify.ai
// http://127.0.0.1:5000
export const baseURL = 'https://egyproperty.dragify.ai';
// export const baseURL = 'http://localhost:4000';

export const baseURLExecute = () => {
   axios.defaults.baseURL = baseURL;
}

// Create axios interceptor to add bearer token to all requests
axios.interceptors.request.use(
  (config) => {
    // Skip adding token for login and register endpoints
    const isAuthEndpoint = config.url?.includes('/users/login') || config.url?.includes('/users/register');
    
    if (!isAuthEndpoint) {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// WhatsApp QR Code API types
export interface QRCodeResponse {
  status: 'authenticated' | 'pending';
  message: string;
  qrCode: string | null;
}

// Medicine Alternative Request types
export interface MedicineAlternativeRequest {
  _id: string;
  original_medicine: string;
  alternative_medicine: string;
  reason: string;
  message_to_customer: string;
  customer_phone: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ApproveResponse {
  success: boolean;
  message: string;
  data: {
    status: string;
  };
}

// Get WhatsApp QR Code
export const getWhatsAppQR = async (): Promise<QRCodeResponse> => {
  try {
    const response = await axios.get('/messages/qr');
    return response.data;
  } catch (error) {
    console.error('Error fetching WhatsApp QR code:', error);
    throw error;
  }
}

// Get pending medicine alternative requests
export const getPendingMedicineAlternatives = async (): Promise<MedicineAlternativeRequest[]> => {
  try {
    const response = await axios.get('/selected-medicine/pending');
    return response.data;
  } catch (error) {
    console.error('Error fetching pending medicine alternatives:', error);
    throw error;
  }
}

// Approve medicine alternative request
export const approveMedicineAlternative = async (id: string): Promise<ApproveResponse> => {
  try {
    const response = await axios.post(`/selected-medicine/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error('Error approving medicine alternative:', error);
    throw error;
  }
}

// SQL Query CRUD Operations

// Create a new SQL Query
export const createSQLQuery = async (data: CreateSQLQueryRequest): Promise<SQLQuery> => {
  try {
    const response = await axios.post('/sql-queries', data);
    return response.data.data;
  } catch (error) {
    console.error('Error creating SQL query:', error);
    throw error;
  }
}

// Get all SQL Queries
export const getAllSQLQueries = async (userId?: string): Promise<SQLQuery[]> => {
  try {
    const params = userId ? { userId } : {};
    const response = await axios.get('/sql-queries', { params });
    return response.data.data;
  } catch (error) {
    console.error('Error fetching SQL queries:', error);
    throw error;
  }
}

// Get SQL Query by ID
export const getSQLQueryById = async (id: string): Promise<SQLQuery> => {
  try {
    const response = await axios.get(`/sql-queries/${id}`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching SQL query:', error);
    throw error;
  }
}

// Update SQL Query
export const updateSQLQuery = async (id: string, data: UpdateSQLQueryRequest): Promise<SQLQuery> => {
  try {
    const response = await axios.put(`/sql-queries/${id}`, data);
    return response.data.data;
  } catch (error) {
    console.error('Error updating SQL query:', error);
    throw error;
  }
}

// Delete SQL Query
export const deleteSQLQuery = async (id: string): Promise<void> => {
  try {
    await axios.delete(`/sql-queries/${id}`);
  } catch (error) {
    console.error('Error deleting SQL query:', error);
    throw error;
  }
}

// Get SQL Queries by User ID
export const getSQLQueriesByUserId = async (userId: string): Promise<SQLQuery[]> => {
  try {
    const response = await axios.get(`/sql-queries/user/${userId}`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching user SQL queries:', error);
    throw error;
  }
}

// User Registration
export const registerUser = async (data: RegisterData): Promise<RegisterResponse> => {
  try {
    const response = await axios.post('/users/register', data);
    return response.data;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
}

// Database URL Management types
export interface DatabaseUrlResponse {
  message: string;
  databaseUrl: string | null;
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
  };
}

export interface UpdateDatabaseUrlRequest {
  databaseUrl: string;
}

export interface UpdateDatabaseUrlResponse {
  message: string;
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
    databaseUrl: string;
  };
}

// Get Database URL
export const getDatabaseUrl = async (userId: string): Promise<DatabaseUrlResponse> => {
  try {
    const response = await axios.get(`/users/${userId}/database-url`);
    return response.data;
  } catch (error) {
    console.error('Error fetching database URL:', error);
    throw error;
  }
}

// Update Database URL
export const updateDatabaseUrl = async (userId: string, databaseUrl: string): Promise<UpdateDatabaseUrlResponse> => {
  try {
    const response = await axios.put(`/users/${userId}/database-url`, { databaseUrl });
    return response.data;
  } catch (error) {
    console.error('Error updating database URL:', error);
    throw error;
  }
}

// Chats and Messages
export const getChatSummaries = async (): Promise<ChatSummary[]> => {
  try {
    const response = await axios.get('/messages/chats');
    return response.data;
  } catch (error) {
    console.error('Error fetching chats:', error);
    throw error;
  }
};

export const getMessagesByPhone = async (
  phone: string,
  page: number = 1,
  limit: number = 50
): Promise<MessagesByPhoneResponse> => {
  try {
    const response = await axios.get(`/messages/${phone}`, { params: { page, limit } });
    return response.data;
  } catch (error) {
    console.error('Error fetching messages by phone:', error);
    throw error;
  }
};

export const sendMessageToPhone = async (
  phone: string,
  message: string
): Promise<{ success?: boolean } | any> => {
  try {
    const response = await axios.post(`/messages/send`, { phone, message });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};
