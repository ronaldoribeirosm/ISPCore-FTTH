import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ticketsApi } from '@/services/api/endpoints'
import { Plus, AlertCircle, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import CreateTicketModal from './CreateTicketModal'

const PRIORITY_CONFIG = {
  Low: { label: 'Baixa', class: 'badge-low' },
  Medium: { label: 'Média', class: 'badge-medium' },
  High: { label: 'Alta', class: 'badge-high' },
  Critical: { label: 'Crítica', class: 'badge-critical' },
} as const

const STATUS_CONFIG = {
  Open: { label: 'Aberto', color: 'bg-blue-500' },
  Triage: { label: 'Triagem', color: 'bg-yellow-500' },
  InProgress: { label: 'Em Atendimento', color: 'bg-purple-500' },
  Resolved: { label: 'Resolvido', color: 'bg-green-500' },
  Closed: { label: 'Fechado', color: 'bg-slate-500' },
} as const

const KANBAN_COLUMNS = ['Open', 'Triage', 'InProgress', 'Resolved', 'Closed'] as const
type TicketStatus = keyof typeof STATUS_CONFIG
type TicketPriority = keyof typeof PRIORITY_CONFIG

export default function TicketsPage() {
  const [view, setView] = useState<'table' | 'kanban'>('table')
  const [filters, setFilters] = useState({ status: '', priority: '', category: '' })
  const [showCreate, setShowCreate] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => ticketsApi.list(filters),
  })

  const tickets = data?.items ?? []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-400" />
            Chamados
          </h1>
          <p className="text-slate-400 text-sm mt-1">{data?.total ?? 0} chamados</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-surface-900 border border-slate-800 rounded-lg overflow-hidden">
            <button onClick={() => setView('table')} className={`px-3 py-2 text-sm transition-colors ${view === 'table' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}>Tabela</button>
            <button onClick={() => setView('kanban')} className={`px-3 py-2 text-sm transition-colors ${view === 'kanban' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}>Kanban</button>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" />Novo Chamado</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="input w-36" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">Todos Status</option>
          {KANBAN_COLUMNS.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
        </select>
        <select className="input w-36" value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
          <option value="">Todas Prioridades</option>
          <option value="Critical">Crítica</option>
          <option value="High">Alta</option>
          <option value="Medium">Média</option>
          <option value="Low">Baixa</option>
        </select>
        <select className="input w-44" value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
          <option value="">Todas Categorias</option>
          <option value="NoInternet">Sem Internet</option>
          <option value="Slowness">Lentidão</option>
          <option value="OnuOffline">ONU Offline</option>
          <option value="CableBreak">Rompimento</option>
          <option value="Configuration">Configuração</option>
        </select>
      </div>

      {view === 'table' ? (
        <div className="card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="table-header text-left py-3 px-4">Chamado</th>
                <th className="table-header text-left py-3 px-4">Cliente</th>
                <th className="table-header text-left py-3 px-4">Categoria</th>
                <th className="table-header text-left py-3 px-4">Prioridade</th>
                <th className="table-header text-left py-3 px-4">Status</th>
                <th className="table-header text-left py-3 px-4">Abertura</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? Array(6).fill(0).map((_, i) => (
                <tr key={i} className="table-row">
                  {Array(6).fill(0).map((_, j) => (
                    <td key={j} className="py-3 px-4"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>
                  ))}
                </tr>
              )) : tickets.map(ticket => (
                <tr key={ticket.id} className="table-row cursor-pointer">
                  <td className="py-3 px-4">
                    <p className="text-sm font-medium text-white">{ticket.title}</p>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-300">{ticket.clientName}</td>
                  <td className="py-3 px-4 text-sm text-slate-400">{ticket.category}</td>
                  <td className="py-3 px-4">
                    <span className={PRIORITY_CONFIG[ticket.priority as TicketPriority]?.class ?? 'badge-low'}>
                      {PRIORITY_CONFIG[ticket.priority as TicketPriority]?.label ?? ticket.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${STATUS_CONFIG[ticket.status as TicketStatus]?.color ?? 'bg-slate-500'}`} />
                      <span className="text-sm text-slate-300">{STATUS_CONFIG[ticket.status as TicketStatus]?.label ?? ticket.status}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-400">
                    {format(new Date(ticket.createdAt), 'dd/MM/yy HH:mm')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map(status => {
            const colTickets = tickets.filter(t => t.status === status)
            const config = STATUS_CONFIG[status]
            return (
              <div key={status} className="flex-shrink-0 w-72 space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
                  <span className="text-sm font-semibold text-slate-300">{config.label}</span>
                  <span className="ml-auto bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full">
                    {colTickets.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colTickets.map(t => (
                    <div key={t.id} className="card hover:border-slate-700 cursor-pointer transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <span className={PRIORITY_CONFIG[t.priority as TicketPriority]?.class ?? 'badge-low'}>
                          {PRIORITY_CONFIG[t.priority as TicketPriority]?.label}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                      <p className="text-sm font-medium text-white mb-1">{t.title}</p>
                      <p className="text-xs text-slate-500">{t.clientName}</p>
                      <p className="text-xs text-slate-600 mt-2">{format(new Date(t.createdAt), 'dd/MM HH:mm')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showCreate && <CreateTicketModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
