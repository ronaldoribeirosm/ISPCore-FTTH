import api from './axios'
import type {
  TokenResponse, Client, Plan, Contract, Ticket,
  WorkOrder, Olt, Cto, CtoPort, Invoice,
  DashboardOperational, DashboardCharts, FinanceIndicators, PaginatedResult,
  Technician, InventoryProduct, InventoryMovement, Notification
} from '@/types'

// Auth
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post<TokenResponse>('/auth/login', data).then(r => r.data),
  refresh: (refreshToken: string) =>
    api.post<TokenResponse>('/auth/refresh', { refreshToken }).then(r => r.data),
  logout: () => api.post('/auth/logout'),
}

// Dashboard
export const dashboardApi = {
  operational: () => api.get<DashboardOperational>('/dashboard/operational').then(r => r.data),
  charts: () => api.get<DashboardCharts>('/dashboard/charts').then(r => r.data),
}

// Notifications
export const notificationsApi = {
  list: (unreadOnly = false) =>
    api.get<Notification[]>('/notifications', { params: { unreadOnly } }).then(r => r.data),
  unreadCount: () =>
    api.get<{ count: number }>('/notifications/unread-count').then(r => r.data),
  markRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
}

// Clients
export const clientsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResult<Client>>('/clients', { params }).then(r => r.data),
  create: (data: unknown) => api.post('/clients', data).then(r => r.data),
  update: (id: string, data: unknown) => api.put(`/clients/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/clients/${id}`),
}

// Plans
export const plansApi = {
  list: () => api.get<Plan[]>('/plans').then(r => r.data),
  create: (data: unknown) => api.post('/plans', data).then(r => r.data),
  update: (id: string, data: unknown) => api.put(`/plans/${id}`, data).then(r => r.data),
  toggle: (id: string) => api.patch(`/plans/${id}/toggle`),
  clone: (id: string) => api.post(`/plans/${id}/clone`),
}

// Contracts
export const contractsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResult<Contract>>('/contracts', { params }).then(r => r.data),
  create: (data: unknown) => api.post('/contracts', data).then(r => r.data),
  suspend: (id: string) => api.post(`/contracts/${id}/suspend`),
  reactivate: (id: string) => api.post(`/contracts/${id}/reactivate`),
  cancel: (id: string) => api.post(`/contracts/${id}/cancel`),
}

// Tickets
export const ticketsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<{ items: Ticket[]; total: number }>('/tickets', { params }).then(r => r.data),
  create: (data: unknown) => api.post('/tickets', data).then(r => r.data),
  transition: (id: string, data: { toStatus: string; comment?: string }) =>
    api.post(`/tickets/${id}/transition`, data),
}

// Work Orders
export const workOrdersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResult<WorkOrder>>('/workorders', { params }).then(r => r.data),
  create: (data: unknown) => api.post('/workorders', data).then(r => r.data),
  checkin: (id: string, lat: number, lng: number) =>
    api.post(`/workorders/${id}/checkin`, { latitude: lat, longitude: lng }),
  checkout: (id: string) => api.post(`/workorders/${id}/checkout`),
}

// Technicians
export const techniciansApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<Technician[]>('/technicians', { params }).then(r => r.data),
}

// Inventory
export const inventoryApi = {
  products: (params?: Record<string, unknown>) =>
    api.get<InventoryProduct[]>('/inventory', { params }).then(r => r.data),
  createProduct: (data: unknown) => api.post<InventoryProduct>('/inventory', data).then(r => r.data),
  movements: (productId?: string) =>
    api.get<InventoryMovement[]>('/inventory/movements', { params: productId ? { productId } : undefined }).then(r => r.data),
  createMovement: (data: unknown) => api.post<InventoryMovement>('/inventory/movements', data).then(r => r.data),
}

// Network
export const networkApi = {
  olts: { list: () => api.get<Olt[]>('/olt').then(r => r.data), create: (d: unknown) => api.post('/olt', d) },
  onus: { list: (p?: Record<string, unknown>) => api.get('/onu', { params: p }).then(r => r.data) },
  ctos: {
    list: () => api.get<Cto[]>('/cto').then(r => r.data),
    create: (d: unknown) => api.post('/cto', d),
    ports: (id: string) => api.get<CtoPort[]>(`/cto/${id}/ports`).then(r => r.data),
  },
  splitters: { list: () => api.get('/splitter').then(r => r.data) },
  fibers: { list: () => api.get('/fiber').then(r => r.data) },
}

// Finance
export const financeApi = {
  invoices: (params?: Record<string, unknown>) =>
    api.get<{ items: Invoice[]; total: number }>('/finance/invoices', { params }).then(r => r.data),
  pay: (id: string) => api.post(`/finance/invoices/${id}/pay`),
  indicators: () => api.get<FinanceIndicators>('/finance/indicators').then(r => r.data),
}
