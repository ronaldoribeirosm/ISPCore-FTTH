import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { clientsApi } from '@/services/api/endpoints'

const schema = z.object({
  name: z.string().min(3, 'Nome obrigatório'),
  document: z.string().min(11, 'Documento inválido'),
  documentType: z.enum(['CPF', 'CNPJ']),
  phone: z.string().optional(),
  whatsApp: z.string().optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  zipCode: z.string().min(8, 'CEP obrigatório'),
  street: z.string().min(3, 'Rua obrigatória'),
  number: z.string().min(1, 'Número obrigatório'),
  complement: z.string().optional(),
  district: z.string().min(2, 'Bairro obrigatório'),
  city: z.string().min(2, 'Cidade obrigatória'),
  state: z.string().length(2, 'UF inválido'),
})

type FormData = z.infer<typeof schema>

export default function CreateClientModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { documentType: 'CPF' }
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => clientsApi.create({
      name: data.name, document: data.document, documentType: data.documentType,
      phone: data.phone, whatsApp: data.whatsApp, email: data.email,
      address: {
        zipCode: data.zipCode, street: data.street, number: data.number,
        complement: data.complement, district: data.district, city: data.city, state: data.state
      }
    }),
    onSuccess: () => {
      toast.success('Cliente cadastrado com sucesso!')
      qc.invalidateQueries({ queryKey: ['clients'] })
      qc.invalidateQueries({ queryKey: ['dashboard-operational'] })
      qc.invalidateQueries({ queryKey: ['dashboard-charts'] })
      onClose()
    },
    onError: () => toast.error('Erro ao cadastrar cliente.'),
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Novo Cliente</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-primary-400 mb-3 uppercase tracking-wide">Dados Pessoais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="label">Nome Completo *</label>
                <input className={`input ${errors.name ? 'border-red-500' : ''}`} {...register('name')} />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="label">Tipo</label>
                <select className="input" {...register('documentType')}>
                  <option value="CPF">CPF</option>
                  <option value="CNPJ">CNPJ</option>
                </select>
              </div>
              <div>
                <label className="label">CPF/CNPJ *</label>
                <input className={`input ${errors.document ? 'border-red-500' : ''}`} {...register('document')} />
                {errors.document && <p className="text-red-400 text-xs mt-1">{errors.document.message}</p>}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-primary-400 mb-3 uppercase tracking-wide">Contato</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="label">Telefone</label>
                <input className="input" placeholder="(00) 0000-0000" {...register('phone')} />
              </div>
              <div>
                <label className="label">WhatsApp</label>
                <input className="input" placeholder="(00) 00000-0000" {...register('whatsApp')} />
              </div>
              <div>
                <label className="label">E-mail</label>
                <input type="email" className="input" {...register('email')} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-primary-400 mb-3 uppercase tracking-wide">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="label">CEP *</label>
                <input className={`input ${errors.zipCode ? 'border-red-500' : ''}`} placeholder="00000-000" {...register('zipCode')} />
              </div>
              <div className="md:col-span-2">
                <label className="label">Rua *</label>
                <input className={`input ${errors.street ? 'border-red-500' : ''}`} {...register('street')} />
              </div>
              <div>
                <label className="label">Número *</label>
                <input className="input" {...register('number')} />
              </div>
              <div>
                <label className="label">Complemento</label>
                <input className="input" {...register('complement')} />
              </div>
              <div>
                <label className="label">Bairro *</label>
                <input className={`input ${errors.district ? 'border-red-500' : ''}`} {...register('district')} />
              </div>
              <div>
                <label className="label">Cidade *</label>
                <input className={`input ${errors.city ? 'border-red-500' : ''}`} {...register('city')} />
              </div>
              <div>
                <label className="label">Estado *</label>
                <input className="input" maxLength={2} placeholder="SP" {...register('state')} />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancelar
            </button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Cadastrar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
