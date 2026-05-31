import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { plansApi } from '@/services/api/endpoints'

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  downloadMbps: z.coerce.number().min(1, 'Velocidade obrigatória'),
  uploadMbps: z.coerce.number().min(1, 'Velocidade obrigatória'),
  price: z.coerce.number().min(0.01, 'Preço obrigatório'),
  loyaltyMonths: z.coerce.number().min(0),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CreatePlanModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { loyaltyMonths: 0 },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => plansApi.create(data),
    onSuccess: () => {
      toast.success('Plano criado com sucesso!')
      qc.invalidateQueries({ queryKey: ['plans'] })
      qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
      onClose()
    },
    onError: () => toast.error('Erro ao criar plano.'),
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Novo Plano</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-5 space-y-4">
          <div>
            <label className="label">Nome do Plano *</label>
            <input className={`input ${errors.name ? 'border-red-500' : ''}`} placeholder="Ex: Fibra 200 Mega" {...register('name')} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Download (Mbps) *</label>
              <input type="number" className={`input ${errors.downloadMbps ? 'border-red-500' : ''}`} {...register('downloadMbps')} />
              {errors.downloadMbps && <p className="text-red-400 text-xs mt-1">{errors.downloadMbps.message}</p>}
            </div>
            <div>
              <label className="label">Upload (Mbps) *</label>
              <input type="number" className={`input ${errors.uploadMbps ? 'border-red-500' : ''}`} {...register('uploadMbps')} />
              {errors.uploadMbps && <p className="text-red-400 text-xs mt-1">{errors.uploadMbps.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Preço Mensal (R$) *</label>
              <input type="number" step="0.01" className={`input ${errors.price ? 'border-red-500' : ''}`} {...register('price')} />
              {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <label className="label">Fidelidade (meses)</label>
              <input type="number" className="input" {...register('loyaltyMonths')} />
            </div>
          </div>

          <div>
            <label className="label">Descrição</label>
            <textarea className="input h-20 resize-none" placeholder="Descrição opcional do plano..." {...register('description')} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Criar Plano'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
