import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { inventoryApi } from '@/services/api/endpoints'
import { Boxes, Plus, ArrowDownCircle, ArrowUpCircle, AlertTriangle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-toastify'
import type { InventoryProduct } from '@/types'

const productSchema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  type: z.string().min(1, 'Tipo obrigatório'),
  unit: z.string().min(1, 'Unidade obrigatória'),
  minStock: z.coerce.number().min(0),
  initialStock: z.coerce.number().min(0),
})

const movementSchema = z.object({
  productId: z.string().uuid(),
  type: z.enum(['In', 'Out']),
  quantity: z.coerce.number().min(1, 'Quantidade deve ser pelo menos 1'),
  notes: z.string().optional(),
})

type ProductForm = z.infer<typeof productSchema>
type MovementForm = z.infer<typeof movementSchema>

function CreateProductModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { unit: 'un', minStock: 0, initialStock: 0 },
  })

  const mutation = useMutation({
    mutationFn: (data: ProductForm) => inventoryApi.createProduct(data),
    onSuccess: () => {
      toast.success('Produto cadastrado!')
      qc.invalidateQueries({ queryKey: ['inventory'] })
      onClose()
    },
    onError: () => toast.error('Erro ao cadastrar produto.'),
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Novo Produto</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-5 space-y-4">
          <div>
            <label className="label">Nome *</label>
            <input className={`input ${errors.name ? 'border-red-500' : ''}`} placeholder="Ex: ONU GPON ZTE" {...register('name')} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tipo *</label>
              <select className="input" {...register('type')}>
                <option value="Equipment">Equipamento</option>
                <option value="Cable">Cabo</option>
                <option value="Connector">Conector</option>
                <option value="Tool">Ferramenta</option>
                <option value="Splitter">Splitter</option>
                <option value="Other">Outro</option>
              </select>
            </div>
            <div>
              <label className="label">Unidade *</label>
              <select className="input" {...register('unit')}>
                <option value="un">Unidade</option>
                <option value="m">Metro</option>
                <option value="rolo">Rolo</option>
                <option value="cx">Caixa</option>
                <option value="kg">Kg</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Estoque Mínimo</label>
              <input type="number" className="input" {...register('minStock')} />
            </div>
            <div>
              <label className="label">Estoque Inicial</label>
              <input type="number" className="input" {...register('initialStock')} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function MovementModal({ type, products, onClose }: { type: 'In' | 'Out'; products: InventoryProduct[]; onClose: () => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<MovementForm>({
    resolver: zodResolver(movementSchema),
    defaultValues: { type, quantity: 1 },
  })

  const mutation = useMutation({
    mutationFn: (data: MovementForm) => inventoryApi.createMovement(data),
    onSuccess: () => {
      toast.success(type === 'In' ? 'Entrada registrada!' : 'Saída registrada!')
      qc.invalidateQueries({ queryKey: ['inventory'] })
      onClose()
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      toast.error(msg ?? 'Erro ao registrar movimentação.')
    },
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-900 border border-slate-800 rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">
            {type === 'In' ? 'Registrar Entrada' : 'Registrar Saída'}
          </h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-5 space-y-4">
          <input type="hidden" value={type} {...register('type')} />
          <div>
            <label className="label">Produto *</label>
            <select className={`input ${errors.productId ? 'border-red-500' : ''}`} {...register('productId')}>
              <option value="">Selecione o produto</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (Estoque: {p.currentStock} {p.unit})
                </option>
              ))}
            </select>
            {errors.productId && <p className="text-red-400 text-xs mt-1">{errors.productId.message}</p>}
          </div>
          <div>
            <label className="label">Quantidade *</label>
            <input type="number" className={`input ${errors.quantity ? 'border-red-500' : ''}`} min={1} {...register('quantity')} />
            {errors.quantity && <p className="text-red-400 text-xs mt-1">{errors.quantity.message}</p>}
          </div>
          <div>
            <label className="label">Observações</label>
            <input className="input" placeholder="Opcional" {...register('notes')} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className={`flex-1 justify-center flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${type === 'In' ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-red-600 hover:bg-red-500 text-white'}`}>
              {mutation.isPending ? 'Salvando...' : type === 'In' ? 'Confirmar Entrada' : 'Confirmar Saída'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function InventoryPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [movementType, setMovementType] = useState<'In' | 'Out' | null>(null)

  const { data: products, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => inventoryApi.products(),
  })

  const lowStockCount = products?.filter(p => p.isLowStock).length ?? 0

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Boxes className="w-6 h-6 text-yellow-400" />
            Estoque
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {products?.length ?? 0} produtos cadastrados
            {lowStockCount > 0 && (
              <span className="ml-2 text-amber-400 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStockCount} com estoque baixo
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMovementType('In')} className="btn-secondary">
            <ArrowDownCircle className="w-4 h-4 text-green-400" />
            Registrar Entrada
          </button>
          <button onClick={() => setMovementType('Out')} className="btn-secondary">
            <ArrowUpCircle className="w-4 h-4 text-red-400" />
            Registrar Saída
          </button>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" />Novo Produto
          </button>
        </div>
      </div>

      <div className="card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="table-header text-left py-3 px-4">Produto</th>
              <th className="table-header text-left py-3 px-4">Tipo</th>
              <th className="table-header text-left py-3 px-4">Unidade</th>
              <th className="table-header text-right py-3 px-4">Mín.</th>
              <th className="table-header text-right py-3 px-4">Atual</th>
              <th className="table-header text-left py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? Array(6).fill(0).map((_, i) => (
              <tr key={i} className="table-row">
                {Array(6).fill(0).map((_, j) => <td key={j} className="py-3 px-4"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>)}
              </tr>
            )) : products?.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  <Boxes className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  Nenhum produto cadastrado ainda.
                </td>
              </tr>
            ) : products?.map(p => (
              <tr key={p.id} className="table-row">
                <td className="py-3 px-4 text-sm font-medium text-white">{p.name}</td>
                <td className="py-3 px-4 text-sm text-slate-400">{p.type}</td>
                <td className="py-3 px-4 text-sm text-slate-400">{p.unit}</td>
                <td className="py-3 px-4 text-sm text-slate-400 text-right">{p.minStock}</td>
                <td className="py-3 px-4 text-sm font-semibold text-right">
                  <span className={p.isLowStock ? 'text-amber-400' : 'text-white'}>{p.currentStock}</span>
                </td>
                <td className="py-3 px-4">
                  {p.isLowStock ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-400">
                      <AlertTriangle className="w-3 h-3" />Baixo
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/40 text-green-400">OK</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateProductModal onClose={() => setShowCreate(false)} />}
      {movementType && (
        <MovementModal
          type={movementType}
          products={products ?? []}
          onClose={() => setMovementType(null)}
        />
      )}
    </div>
  )
}
