import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { clientsApi } from '@/services/api/endpoints'
import { Plus, Search, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { format } from 'date-fns'
import type { Client } from '@/types'
import CreateClientModal from './CreateClientModal'

function StatusBadge({ status }: { status: Client['status'] }) {
  const map = {
    Active: 'badge-active', Suspended: 'badge-suspended', Cancelled: 'badge-cancelled'
  } as const
  const label = { Active: 'Ativo', Suspended: 'Suspenso', Cancelled: 'Cancelado' }
  return <span className={map[status]}>{label[status]}</span>
}

export default function ClientsPage() {
  const [filters, setFilters] = useState({ name: '', document: '', status: '', city: '' })
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['clients', filters, page],
    queryFn: () => clientsApi.list({ ...filters, page, pageSize: 20 }),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-primary-400" />
            Clientes
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {data?.totalCount ?? 0} clientes cadastrados
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Novo Cliente
        </button>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nome..."
              className="input pl-9"
              value={filters.name}
              onChange={e => { setFilters(f => ({ ...f, name: e.target.value })); setPage(1) }}
            />
          </div>
          <input
            type="text"
            placeholder="CPF/CNPJ"
            className="input w-40"
            value={filters.document}
            onChange={e => { setFilters(f => ({ ...f, document: e.target.value })); setPage(1) }}
          />
          <select
            className="input w-36"
            value={filters.status}
            onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1) }}
          >
            <option value="">Todos</option>
            <option value="Active">Ativo</option>
            <option value="Suspended">Suspenso</option>
            <option value="Cancelled">Cancelado</option>
          </select>
          <input
            type="text"
            placeholder="Cidade"
            className="input w-36"
            value={filters.city}
            onChange={e => { setFilters(f => ({ ...f, city: e.target.value })); setPage(1) }}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="table-header text-left py-3 px-4">Cliente</th>
                <th className="table-header text-left py-3 px-4">Documento</th>
                <th className="table-header text-left py-3 px-4">Plano</th>
                <th className="table-header text-left py-3 px-4">Status</th>
                <th className="table-header text-left py-3 px-4">Últ. Pagamento</th>
                <th className="table-header text-left py-3 px-4">Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(8).fill(0).map((_, i) => (
                  <tr key={i} className="table-row">
                    {Array(6).fill(0).map((_, j) => (
                      <td key={j} className="py-3 px-4">
                        <div className="h-4 bg-slate-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Nenhum cliente encontrado
                  </td>
                </tr>
              ) : data?.items.map(client => (
                <tr key={client.id} className="table-row cursor-pointer">
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-sm font-medium text-white">{client.name}</p>
                      {client.city && <p className="text-xs text-slate-500">{client.city}</p>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-300">{client.document}</td>
                  <td className="py-3 px-4 text-sm text-slate-300">{client.planName ?? '—'}</td>
                  <td className="py-3 px-4"><StatusBadge status={client.status} /></td>
                  <td className="py-3 px-4 text-sm text-slate-400">
                    {client.lastPayment ? format(new Date(client.lastPayment), 'dd/MM/yyyy') : '—'}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-400">
                    {format(new Date(client.createdAt), 'dd/MM/yyyy')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
            <p className="text-sm text-slate-400">
              Página {data.page} de {data.totalPages} ({data.totalCount} registros)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={!data.hasPreviousPage}
                className="btn-secondary py-1.5 px-3 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!data.hasNextPage}
                className="btn-secondary py-1.5 px-3 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showCreate && <CreateClientModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
