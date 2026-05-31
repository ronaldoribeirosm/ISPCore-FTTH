export interface PaginatedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: UserInfo
}

export interface UserInfo {
  id: string
  name: string
  email: string
  role: string
  companyId: string
}

export interface Client {
  id: string
  name: string
  document: string
  documentType: string
  phone?: string
  whatsApp?: string
  email?: string
  status: 'Active' | 'Suspended' | 'Cancelled'
  city?: string
  planName?: string
  lastPayment?: string
  createdAt: string
}

export interface Plan {
  id: string
  name: string
  downloadMbps: number
  uploadMbps: number
  price: number
  loyaltyMonths: number
  description?: string
  isActive: boolean
  createdAt: string
}

export interface Contract {
  id: string
  clientId: string
  clientName: string
  planId: string
  planName: string
  activationDate: string
  expiryDate?: string
  status: 'Active' | 'Suspended' | 'Cancelled'
  createdAt: string
}

export interface Ticket {
  id: string
  clientId: string
  clientName: string
  title: string
  category: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  status: 'Open' | 'Triage' | 'InProgress' | 'Resolved' | 'Closed'
  createdAt: string
  updatedAt: string
}

export interface WorkOrder {
  id: string
  clientId: string
  clientName: string
  technicianName?: string
  type: string
  status: string
  scheduledDate?: string
  scheduledTime?: string
  createdAt: string
}

export interface Olt {
  id: string
  name: string
  manufacturer?: string
  model?: string
  ipAddress: string
  rack?: string
  slot?: string
  isActive: boolean
  totalOnus: number
  onlineOnus: number
}

export interface Cto {
  id: string
  code: string
  name: string
  latitude: number
  longitude: number
  address?: string
  capacity: number
  occupiedPorts: number
  freePorts: number
}

export interface CtoPort {
  portNumber: number
  status: 'Free' | 'Occupied' | 'Defective'
  contractId?: string
  clientName?: string
}

export interface Invoice {
  id: string
  clientId: string
  clientName: string
  amount: number
  dueDate: string
  paidAt?: string
  status: 'Pending' | 'Paid' | 'Overdue' | 'Cancelled'
  reference?: string
}

export interface DashboardOperational {
  activeClients: number
  suspendedClients: number
  openTickets: number
  pendingOrders: number
  monthlyRevenue: number
  annualRevenue: number
  techniciansInField: number
  availableCtoPorts: number
  recentTickets: Ticket[]
  recentOrders: WorkOrder[]
}

export interface FinanceIndicators {
  monthlyRevenue: number
  annualRevenue: number
  defaultRate: number
  averageTicket: number
  totalClients: number
  defaultingClients: number
}

export interface Technician {
  id: string
  userId: string
  name: string
  team: string
  phone?: string
  vehicle?: string
  isActive: boolean
}

export interface InventoryProduct {
  id: string
  name: string
  type: string
  unit: string
  minStock: number
  currentStock: number
  isLowStock: boolean
}

export interface InventoryMovement {
  id: string
  productId: string
  productName: string
  type: string
  quantity: number
  notes?: string
  createdAt: string
}

export interface Notification {
  id: string
  type: string
  channel: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export interface MonthlyDataPoint {
  month: string
  value: number
}

export interface CategoryDataPoint {
  category: string
  count: number
}

export interface DashboardCharts {
  revenueByMonth: MonthlyDataPoint[]
  newClientsByMonth: MonthlyDataPoint[]
  ticketsByCategory: CategoryDataPoint[]
}
