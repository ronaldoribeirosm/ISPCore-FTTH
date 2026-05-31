import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { contractsApi } from '@/services/api/endpoints'
import { FileText, Plus, PauseCircle, PlayCircle, XCircle, Search } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'react-toastify'
import CreateContractModal from './CreateContractModal'

const STATUS_MAP = {
  Active: { label: 'Ativo', badge: 'badge-active' },
  Suspended: { label: 'Suspenso', badge: 'badge-suspended' },
  Cancelled: { label: 'Cancelado', badge: 'badge-cancelled' },
} as const

export default function ContractsPage() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [filters, setFilters] = useState({ status: '', clientName: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['contracts', filters],
    queryFn: () => contractsApi.list(filters),
  })

  const invalidateDash = () => {
    qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
    qc.invalidateQueries({ queryKey: ['dashboard-charts'] })
  }

  const suspend = useMutation({ mutationFn: contractsApi.suspend, onSuccess: () => { toast.success('Contrato suspenso'); qc.invalidateQueries({ queryKey: ['contracts'] }); invalidateDash() } })
  const reactivate = useMutation({ mutationFn: contractsApi.reactivate, onSuccess: () => { toast.success('Contrato reativado'); qc.invalidateQueries({ queryKey: ['contracts'] }); invalidateDash() } })
  const cancel = useMutation({ mutationFn: contractsApi.cancel, onSuccess: () => { toast.success('Contrato cancelado'); qc.invalidateQueries({ queryKey: ['contracts'] }); invalidateDash() } })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary-400" />
            Contratos
          </h1>
          <p className="text-slate-400 text-sm mt-1">{data?.totalCount ?? 0} contratos</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" />Novo Contrato</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por cliente..."
            className="input pl-9"
            value={filters.clientName}
            onChange={e => setFilters(f => ({ ...f, clientName: e.target.value }))}
          />
        </div>
        <select className="input w-36" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">Todos Status</option>
          <option value="Active">Ativo</option>
          <option value="Suspended">Suspenso</option>
          <option value="Cancelled">Cancelado</option>
        </select>
      </div>

      <div className="card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="table-header text-left py-3 px-4">Cliente</th>
              <th className="table-header text-left py-3 px-4">Plano</th>
              <th className="table-header text-left py-3 px-4">Ativação</th>
              <th className="table-header text-left py-3 px-4">Status</th>
              <th className="table-header text-left py-3 px-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array(6).fill(0).map((_, i) => (
              <tr key={i} className="table-row">
                {Array(5).fill(0).map((_, j) => <td key={j} className="py-3 px-4"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>)}
              </tr>
            )) : data?.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">Nenhum contrato encontrado</td>
              </tr>
            ) : data?.items.map(c => (
              <tr key={c.id} className="table-row">
                <td className="py-3 px-4 text-sm font-medium text-white">{c.clientName}</td>
                <td className="py-3 px-4 text-sm text-slate-300">{c.planName}</td>
                <td className="py-3 px-4 text-sm text-slate-400">{format(new Date(c.activationDate), 'dd/MM/yyyy')}</td>
                <td className="py-3 px-4">
                  <span className={STATUS_MAP[c.status]?.badge ?? 'badge-cancelled'}>
                    {STATUS_MAP[c.status]?.label ?? c.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {c.status === 'Active' && (
                      <button onClick={() => suspend.mutate(c.id)} title="Suspender" className="text-yellow-400 hover:text-yellow-300">
                        <PauseCircle className="w-4 h-4" />
                      </button>
                    )}
                    {c.status === 'Suspended' && (
                      <button onClick={() => reactivate.mutate(c.id)} title="Reativar" className="text-green-400 hover:text-green-300">
                        <PlayCircle className="w-4 h-4" />
                      </button>
                    )}
                    {c.status !== 'Cancelled' && (
                      <button onClick={() => cancel.mutate(c.id)} title="Cancelar" className="text-red-400 hover:text-red-300">
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateContractModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
