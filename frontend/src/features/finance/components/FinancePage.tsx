import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { financeApi } from '@/services/api/endpoints'
import { DollarSign, TrendingUp, AlertTriangle, Users, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'react-toastify'
import type { Invoice } from '@/types'

function InvoiceStatusBadge({ status }: { status: Invoice['status'] }) {
  const config = {
    Pending: 'bg-yellow-900/50 text-yellow-400 border-yellow-800',
    Paid: 'bg-green-900/50 text-green-400 border-green-800',
    Overdue: 'bg-red-900/50 text-red-400 border-red-800',
    Cancelled: 'bg-slate-800 text-slate-400 border-slate-700',
  }
  const label = { Pending: 'Pendente', Paid: 'Pago', Overdue: 'Vencido', Cancelled: 'Cancelado' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config[status]}`}>
      {label[status]}
    </span>
  )
}

export default function FinancePage() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data: indicators } = useQuery({
    queryKey: ['finance-indicators'],
    queryFn: financeApi.indicators,
  })

  const { data: invoicesData, isLoading } = useQuery({
    queryKey: ['invoices', statusFilter, page],
    queryFn: () => financeApi.invoices({ status: statusFilter, page, pageSize: 20 }),
  })

  const payMutation = useMutation({
    mutationFn: financeApi.pay,
    onSuccess: () => {
      toast.success('Pagamento registrado!')
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['finance-indicators'] })
    },
  })

  const ind = indicators ?? { monthlyRevenue: 0, annualRevenue: 0, defaultRate: 0, averageTicket: 0, totalClients: 0, defaultingClients: 0 }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-green-400" />
          Financeiro
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            <span className="text-xs text-slate-400 font-medium uppercase">Receita Mensal</span>
          </div>
          <p className="text-2xl font-bold text-white">
            R$ {ind.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-primary-400" />
            <span className="text-xs text-slate-400 font-medium uppercase">Receita Anual</span>
          </div>
          <p className="text-2xl font-bold text-white">
            R$ {ind.annualRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-xs text-slate-400 font-medium uppercase">Inadimplência</span>
          </div>
          <p className="text-2xl font-bold text-white">{ind.defaultRate.toFixed(1)}%</p>
          <p className="text-xs text-slate-500">{ind.defaultingClients} clientes</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-fiber-400" />
            <span className="text-xs text-slate-400 font-medium uppercase">Ticket Médio</span>
          </div>
          <p className="text-2xl font-bold text-white">
            R$ {ind.averageTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Contas a Receber</h2>
          <select
            className="input w-36 py-1.5 text-sm"
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          >
            <option value="">Todas</option>
            <option value="Pending">Pendentes</option>
            <option value="Paid">Pagas</option>
            <option value="Overdue">Vencidas</option>
          </select>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="table-header text-left py-3 px-4">Cliente</th>
              <th className="table-header text-left py-3 px-4">Referência</th>
              <th className="table-header text-left py-3 px-4">Valor</th>
              <th className="table-header text-left py-3 px-4">Vencimento</th>
              <th className="table-header text-left py-3 px-4">Status</th>
              <th className="table-header text-left py-3 px-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array(8).fill(0).map((_, i) => (
              <tr key={i} className="table-row">
                {Array(6).fill(0).map((_, j) => (
                  <td key={j} className="py-3 px-4"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>
                ))}
              </tr>
            )) : invoicesData?.items.map(inv => (
              <tr key={inv.id} className="table-row">
                <td className="py-3 px-4 text-sm text-white">{inv.clientName}</td>
                <td className="py-3 px-4 text-sm text-slate-400">{inv.reference ?? '—'}</td>
                <td className="py-3 px-4 text-sm font-medium text-white">
                  R$ {inv.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-3 px-4 text-sm text-slate-400">
                  {format(new Date(inv.dueDate), 'dd/MM/yyyy')}
                </td>
                <td className="py-3 px-4"><InvoiceStatusBadge status={inv.status} /></td>
                <td className="py-3 px-4">
                  {inv.status === 'Pending' || inv.status === 'Overdue' ? (
                    <button
                      onClick={() => payMutation.mutate(inv.id)}
                      disabled={payMutation.isPending}
                      className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Registrar Pagamento
                    </button>
                  ) : (
                    <span className="text-xs text-slate-600">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
