import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { networkApi } from '@/services/api/endpoints'
import { Radio, Plus } from 'lucide-react'
import type { Cto, CtoPort } from '@/types'

function PortGrid({ ports }: { ports: CtoPort[] }) {
  return (
    <div className="grid grid-cols-4 gap-2 mt-4">
      {ports.map(port => (
        <div
          key={port.portNumber}
          title={port.clientName ?? 'Livre'}
          className={`
            relative p-2 rounded-lg border text-center cursor-pointer transition-all
            ${port.status === 'Free' ? 'bg-green-900/20 border-green-800/50 hover:border-green-600' :
              port.status === 'Occupied' ? 'bg-blue-900/20 border-blue-800/50' :
              'bg-red-900/20 border-red-800/50'}
          `}
        >
          <p className="text-xs font-bold text-slate-300">{port.portNumber}</p>
          {port.status === 'Occupied' && (
            <p className="text-xs text-blue-400 truncate mt-0.5" style={{ fontSize: '10px' }}>
              {port.clientName?.split(' ')[0]}
            </p>
          )}
          {port.status === 'Free' && (
            <p className="text-xs text-green-500" style={{ fontSize: '10px' }}>Livre</p>
          )}
        </div>
      ))}
    </div>
  )
}

function CtoCard({ cto }: { cto: Cto }) {
  const [expanded, setExpanded] = useState(false)
  const { data: ports } = useQuery({
    queryKey: ['cto-ports', cto.id],
    queryFn: () => networkApi.ctos.ports(cto.id),
    enabled: expanded,
  })

  const occupancy = Math.round((cto.occupiedPorts / cto.capacity) * 100)

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-fiber-500" />
            <span className="font-semibold text-white">{cto.code}</span>
          </div>
          <p className="text-sm text-slate-400 mt-0.5">{cto.name}</p>
          {cto.address && <p className="text-xs text-slate-500">{cto.address}</p>}
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-white">{occupancy}%</p>
          <p className="text-xs text-slate-500">ocupação</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 bg-slate-800 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              occupancy >= 90 ? 'bg-red-500' :
              occupancy >= 70 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${occupancy}%` }}
          />
        </div>
        <span className="text-xs text-slate-400 whitespace-nowrap">
          {cto.occupiedPorts}/{cto.capacity}
        </span>
      </div>

      <div className="flex gap-4 text-sm mb-3">
        <span className="text-green-400">{cto.freePorts} livres</span>
        <span className="text-blue-400">{cto.occupiedPorts} ocupadas</span>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-xs text-primary-400 hover:text-primary-300 transition-colors text-center py-1"
      >
        {expanded ? 'Ocultar portas' : 'Ver controle de portas'}
      </button>

      {expanded && ports && <PortGrid ports={ports} />}
    </div>
  )
}

export default function CtoPage() {
  const { data: ctos, isLoading } = useQuery({
    queryKey: ['ctos'],
    queryFn: networkApi.ctos.list,
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-fiber-400" />
            CTOs
          </h1>
          <p className="text-slate-400 text-sm mt-1">{ctos?.length ?? 0} CTOs cadastradas</p>
        </div>
        <button className="btn-primary"><Plus className="w-4 h-4" />Nova CTO</button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="card h-48 animate-pulse bg-slate-800" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ctos?.map(cto => <CtoCard key={cto.id} cto={cto} />)}
        </div>
      )}
    </div>
  )
}
