import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { workOrdersApi, clientsApi, techniciansApi } from '@/services/api/endpoints'

const schema = z.object({
  clientId: z.string().uuid('Selecione um cliente'),
  type: z.string().min(1, 'Tipo obrigatório'),
  technicianId: z.string().optional(),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  observations: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CreateWorkOrderModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()

  const { data: clientsData } = useQuery({
    queryKey: ['clients-all'],
    queryFn: () => clientsApi.list({ pageSize: 200 }),
  })

  const { data: technicians } = useQuery({
    queryKey: ['technicians-all'],
    queryFn: () => techniciansApi.list({ activeOnly: true }),
  })

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'Installation' },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => workOrdersApi.create({
      ...data,
      technicianId: data.technicianId || undefined,
      scheduledDate: data.scheduledDate || undefined,
      scheduledTime: data.scheduledTime || undefined,
    }),
    onSuccess: () => {
      toast.success('Ordem de serviço criada!')
      qc.invalidateQueries({ queryKey: ['workorders'] })
      qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
      onClose()
    },
    onError: () => toast.error('Erro ao criar ordem de serviço.'),
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Nova Ordem de Serviço</h2>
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tipo *</label>
              <select className="input" {...register('type')}>
                <option value="Installation">Instalação</option>
                <option value="Maintenance">Manutenção</option>
                <option value="Removal">Retirada</option>
                <option value="Relocation">Mudança</option>
                <option value="Upgrade">Upgrade</option>
              </select>
            </div>
            <div>
              <label className="label">Técnico</label>
              <select className="input" {...register('technicianId')}>
                <option value="">A definir</option>
                {technicians?.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Data Agendada</label>
              <input type="date" className="input" {...register('scheduledDate')} />
            </div>
            <div>
              <label className="label">Horário</label>
              <input type="time" className="input" {...register('scheduledTime')} />
            </div>
          </div>

          <div>
            <label className="label">Observações</label>
            <textarea className="input h-24 resize-none" placeholder="Instruções ou observações para o técnico..." {...register('observations')} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Criar Ordem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
