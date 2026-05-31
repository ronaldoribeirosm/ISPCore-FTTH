import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { contractsApi, clientsApi, plansApi } from '@/services/api/endpoints'

const schema = z.object({
  clientId: z.string().uuid('Selecione um cliente'),
  planId: z.string().uuid('Selecione um plano'),
  activationDate: z.string().min(1, 'Data de ativação obrigatória'),
  expiryDate: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CreateContractModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()

  const { data: clientsData } = useQuery({
    queryKey: ['clients-all'],
    queryFn: () => clientsApi.list({ pageSize: 200 }),
  })

  const { data: plans } = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.list,
  })

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { activationDate: new Date().toISOString().split('T')[0] },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => contractsApi.create({
      clientId: data.clientId,
      planId: data.planId,
      activationDate: data.activationDate,
      expiryDate: data.expiryDate || undefined,
    }),
    onSuccess: () => {
      toast.success('Contrato criado com sucesso!')
      qc.invalidateQueries({ queryKey: ['contracts'] })
      qc.invalidateQueries({ queryKey: ['clients'] })
      qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
      qc.invalidateQueries({ queryKey: ['dashboard-charts'] })
      onClose()
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      toast.error(msg ?? 'Erro ao criar contrato.')
    },
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Novo Contrato</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-5 space-y-4">
          <div>
            <label className="label">Cliente *</label>
            <select className={`input ${errors.clientId ? 'border-red-500' : ''}`} {...register('clientId')}>
              <option value="">Selecione o cliente</option>
              {clientsData?.items.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.clientId && <p className="text-red-400 text-xs mt-1">{errors.clientId.message}</p>}
          </div>

          <div>
            <label className="label">Plano *</label>
            <select className={`input ${errors.planId ? 'border-red-500' : ''}`} {...register('planId')}>
              <option value="">Selecione o plano</option>
              {plans?.filter(p => p.isActive).map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.downloadMbps}/{p.uploadMbps} Mbps — R$ {p.price.toFixed(2)}/mês
                </option>
              ))}
            </select>
            {errors.planId && <p className="text-red-400 text-xs mt-1">{errors.planId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Data de Ativação *</label>
              <input type="date" className={`input ${errors.activationDate ? 'border-red-500' : ''}`} {...register('activationDate')} />
              {errors.activationDate && <p className="text-red-400 text-xs mt-1">{errors.activationDate.message}</p>}
            </div>
            <div>
              <label className="label">Fidelidade até</label>
              <input type="date" className="input" {...register('expiryDate')} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Criar Contrato'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
