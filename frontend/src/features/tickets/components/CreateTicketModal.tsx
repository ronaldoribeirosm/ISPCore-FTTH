import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { ticketsApi, clientsApi } from '@/services/api/endpoints'

const schema = z.object({
  clientId: z.string().uuid('Selecione um cliente'),
  title: z.string().min(3, 'Título obrigatório'),
  description: z.string().optional(),
  category: z.string().min(1, 'Categoria obrigatória'),
  priority: z.string().min(1, 'Prioridade obrigatória'),
})

type FormData = z.infer<typeof schema>

export default function CreateTicketModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const { data: clientsData } = useQuery({
    queryKey: ['clients-all'],
    queryFn: () => clientsApi.list({ pageSize: 200 }),
  })

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'Medium', category: 'NoInternet' },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => ticketsApi.create(data),
    onSuccess: () => {
      toast.success('Chamado aberto com sucesso!')
      qc.invalidateQueries({ queryKey: ['tickets'] })
      qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
      onClose()
    },
    onError: () => toast.error('Erro ao abrir chamado.'),
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Novo Chamado</h2>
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
            <label className="label">Título *</label>
            <input className={`input ${errors.title ? 'border-red-500' : ''}`} placeholder="Descreva o problema brevemente" {...register('title')} />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Categoria *</label>
              <select className="input" {...register('category')}>
                <option value="NoInternet">Sem Internet</option>
                <option value="Slowness">Lentidão</option>
                <option value="OnuOffline">ONU Offline</option>
                <option value="CableBreak">Rompimento</option>
                <option value="Configuration">Configuração</option>
              </select>
            </div>
            <div>
              <label className="label">Prioridade *</label>
              <select className="input" {...register('priority')}>
                <option value="Low">Baixa</option>
                <option value="Medium">Média</option>
                <option value="High">Alta</option>
                <option value="Critical">Crítica</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Descrição</label>
            <textarea className="input h-24 resize-none" placeholder="Detalhes adicionais sobre o problema..." {...register('description')} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Abrir Chamado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
