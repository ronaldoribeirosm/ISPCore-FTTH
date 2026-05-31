import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { plansApi } from '@/services/api/endpoints'
import { Package, Plus, Copy, Power } from 'lucide-react'
import { toast } from 'react-toastify'
import CreatePlanModal from './CreatePlanModal'

export default function PlansPage() {
  const [showCreate, setShowCreate] = useState(false)
  const qc = useQueryClient()
  const { data: plans, isLoading } = useQuery({ queryKey: ['plans'], queryFn: plansApi.list })

  const invalidateDash = () => {
    qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
    qc.invalidateQueries({ queryKey: ['dashboard-charts'] })
  }

  const toggleMutation = useMutation({
    mutationFn: plansApi.toggle,
    onSuccess: () => { toast.success('Plano atualizado!'); qc.invalidateQueries({ queryKey: ['plans'] }); invalidateDash() },
  })

  const cloneMutation = useMutation({
    mutationFn: plansApi.clone,
    onSuccess: () => { toast.success('Plano clonado!'); qc.invalidateQueries({ queryKey: ['plans'] }); invalidateDash() },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-primary-400" />
            Planos
          </h1>
          <p className="text-slate-400 text-sm mt-1">{plans?.length ?? 0} planos cadastrados</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" />Novo Plano</button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(5).fill(0).map((_, i) => <div key={i} className="card h-48 animate-pulse bg-slate-800" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {plans?.map(plan => (
            <div key={plan.id} className={`card border ${plan.isActive ? 'border-slate-800' : 'border-slate-800 opacity-60'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {plan.loyaltyMonths > 0 ? `Fidelidade: ${plan.loyaltyMonths} meses` : 'Sem fidelidade'}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${plan.isActive ? 'bg-green-900/50 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {plan.isActive ? 'Ativo' : 'Inativo'}
                </span>
              </div>

              <div className="flex gap-4 mb-3">
                <div className="text-center flex-1 bg-surface-950/70 rounded-lg p-3">
                  <p className="text-2xl font-bold text-cyan-400">{plan.downloadMbps}</p>
                  <p className="text-xs text-slate-500">Mbps DOWN</p>
                </div>
                <div className="text-center flex-1 bg-surface-950/70 rounded-lg p-3">
                  <p className="text-2xl font-bold text-primary-400">{plan.uploadMbps}</p>
                  <p className="text-xs text-slate-500">Mbps UP</p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <p className="text-xl font-bold text-white">
                  R$ {plan.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  <span className="text-sm text-slate-500 font-normal">/mês</span>
                </p>
              </div>

              {plan.description && (
                <p className="text-xs text-slate-500 mb-3">{plan.description}</p>
              )}

              <div className="flex gap-2 pt-3 border-t border-slate-800">
                <button
                  onClick={() => cloneMutation.mutate(plan.id)}
                  className="btn-secondary flex-1 justify-center py-1.5 text-xs"
                >
                  <Copy className="w-3 h-3" />Clonar
                </button>
                <button
                  onClick={() => toggleMutation.mutate(plan.id)}
                  className={`flex-1 justify-center py-1.5 text-xs flex items-center gap-1.5 rounded-lg font-medium transition-colors ${
                    plan.isActive
                      ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900/50'
                      : 'bg-green-900/30 hover:bg-green-900/50 text-green-400 border border-green-900/50'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  {plan.isActive ? 'Desativar' : 'Ativar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreatePlanModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
