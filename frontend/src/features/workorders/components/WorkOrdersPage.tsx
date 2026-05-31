import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { workOrdersApi } from '@/services/api/endpoints'
import { ClipboardList, Plus } from 'lucide-react'
import { format } from 'date-fns'
import CreateWorkOrderModal from './CreateWorkOrderModal'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  Pending: { label: 'Pendente', color: 'bg-yellow-900/50 text-yellow-400' },
  Scheduled: { label: 'Agendado', color: 'bg-blue-900/50 text-blue-400' },
  InProgress: { label: 'Em Andamento', color: 'bg-purple-900/50 text-purple-400' },
  Completed: { label: 'Concluído', color: 'bg-green-900/50 text-green-400' },
  Cancelled: { label: 'Cancelado', color: 'bg-slate-800 text-slate-400' },
}

const TYPE_LABELS: Record<string, string> = {
  Installation: 'Instalação', Maintenance: 'Manutenção',
  Removal: 'Retirada', Relocation: 'Mudança', Upgrade: 'Upgrade',
}

export default function WorkOrdersPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [filters, setFilters] = useState({ status: '', type: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['workorders', filters],
    queryFn: () => workOrdersApi.list(filters),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-orange-400" />
            Ordens de Serviço
          </h1>
          <p className="text-slate-400 text-sm mt-1">{data?.totalCount ?? 0} ordens</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" />Nova Ordem</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="input w-40" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">Todos Status</option>
          {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
        </select>
        <select className="input w-44" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
          <option value="">Todos Tipos</option>
          {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div className="card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="table-header text-left py-3 px-4">Cliente</th>
              <th className="table-header text-left py-3 px-4">Tipo</th>
              <th className="table-header text-left py-3 px-4">Técnico</th>
              <th className="table-header text-left py-3 px-4">Agendamento</th>
              <th className="table-header text-left py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array(8).fill(0).map((_, i) => (
              <tr key={i} className="table-row">
                {Array(5).fill(0).map((_, j) => <td key={j} className="py-3 px-4"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>)}
              </tr>
            )) : data?.items.map(wo => (
              <tr key={wo.id} className="table-row cursor-pointer">
                <td className="py-3 px-4 text-sm font-medium text-white">{wo.clientName}</td>
                <td className="py-3 px-4">
                  <span className="text-sm text-slate-300">{TYPE_LABELS[wo.type] ?? wo.type}</span>
                </td>
                <td className="py-3 px-4 text-sm text-slate-400">{wo.technicianName ?? 'A definir'}</td>
                <td className="py-3 px-4 text-sm text-slate-400">
                  {wo.scheduledDate
                    ? `${format(new Date(wo.scheduledDate), 'dd/MM/yyyy')} ${wo.scheduledTime ?? ''}`
                    : '—'}
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full ${STATUS_CONFIG[wo.status]?.color ?? 'bg-slate-800 text-slate-400'}`}>
                    {STATUS_CONFIG[wo.status]?.label ?? wo.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateWorkOrderModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
