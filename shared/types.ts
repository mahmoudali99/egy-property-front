export interface Customer {
  id: string;
  name: string;
  phone: string;
  orderStatus: string;
}

export interface Complaint {
  id: string;
  complaintId: string;
  customerName: string;
  customerPhone: string;
  title: string;
  content: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  createdAt: Date;
}

export interface Message {
  id: string;
  customerId: string;
  content: string;
  sender: string;
  timestamp: Date;
  fileURL?: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: string;
  status: string;
}

export interface Request {
  id: string;
  orderId: string;
  customerName: string;
  customerId: string;
  customerPhone?: string;
  customerAddress?: string;
  medicineName: string;
  quantity: number;
  stockStatus: string;
  date: Date;
  status: string;
  medicines?: string[];
  medicineItems?: any[];
  totalAmount?: number;
}

export interface SQLQuery {
  _id: string;
  userId: string;
  query: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSQLQueryRequest {
  userId: string;
  query: string;
  name: string;
  description: string;
}

export interface UpdateSQLQueryRequest {
  query?: string;
  name?: string;
  description?: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  sessionId: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface RegisterData {
  name: string;
  username: string;
  email: string;
  password: string;
  phone: string;
}

export interface RegisterResponse {
  message: string;
  user: User;
  token: string;
}

// Chat and Messages API types
export type InterestType =
  | 'Residential'
  | 'Commercial'
  | 'Industrial'
  | 'Land'
  | 'Vacation / Secondary Homes'
  | 'Unknown';

export type SalesCategory =
  | 'New Leads'
  | 'Hot Leads'
  | 'Qualified Buyers'
  | 'Repeat Clients'
  | 'Referrals'
  | 'Unknown';

export interface ChatSummary {
  phone: string;
  name: string;
  lastMessage: string;
  lastAt: string; // ISO string
  isAgent: boolean;
  interestType?: InterestType;
  salesCategory?: SalesCategory;
}

export interface ChatMessageEntry {
  body: string;
  fileURL?: string;
  isAgent: boolean;
  createdAt: string; // ISO string
}

export interface MessagesByPhoneResponse {
  messages: ChatMessageEntry[];
  categorization: {
    interestType: InterestType;
    salesCategory: SalesCategory;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
