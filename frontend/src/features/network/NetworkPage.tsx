import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { networkApi } from '@/services/api/endpoints'
import { Wifi, Activity, Cable, Radio } from 'lucide-react'

const TABS = [
  { id: 'olt', label: 'OLTs', icon: Wifi },
  { id: 'onu', label: 'ONUs', icon: Activity },
  { id: 'splitter', label: 'Splitters', icon: Radio },
  { id: 'fiber', label: 'Cabos Ópticos', icon: Cable },
] as const

export default function NetworkPage() {
  const [tab, setTab] = useState<typeof TABS[number]['id']>('olt')
  const { data: olts } = useQuery({ queryKey: ['olts'], queryFn: networkApi.olts.list, enabled: tab === 'olt' })
  const { data: onus } = useQuery({ queryKey: ['onus'], queryFn: () => networkApi.onus.list(), enabled: tab === 'onu' })
  const { data: splitters } = useQuery({ queryKey: ['splitters'], queryFn: networkApi.splitters.list, enabled: tab === 'splitter' })
  const { data: fibers } = useQuery({ queryKey: ['fibers'], queryFn: networkApi.fibers.list, enabled: tab === 'fiber' })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Wifi className="w-6 h-6 text-fiber-400" />
          Rede FTTH
        </h1>
        <p className="text-slate-400 text-sm mt-1">Gestão de equipamentos de rede</p>
      </div>

      <div className="flex gap-1 bg-surface-900 border border-slate-800 rounded-xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'olt' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {olts?.map((olt: { id: string; name: string; manufacturer?: string; model?: string; ipAddress: string; rack?: string; slot?: string; isActive: boolean; totalOnus: number; onlineOnus: number }) => (
            <div key={olt.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white">{olt.name}</h3>
                  <p className="text-xs text-slate-500">{olt.manufacturer} {olt.model}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${olt.isActive ? 'bg-green-900/50 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {olt.isActive ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>IP</span>
                  <span className="text-white font-mono">{olt.ipAddress}</span>
                </div>
                {olt.rack && <div className="flex justify-between text-slate-400"><span>Rack</span><span className="text-white">{olt.rack}</span></div>}
                {olt.slot && <div className="flex justify-between text-slate-400"><span>Slot</span><span className="text-white">{olt.slot}</span></div>}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-800 flex gap-4">
                <div className="text-center flex-1">
                  <p className="text-lg font-bold text-green-400">{olt.onlineOnus}</p>
                  <p className="text-xs text-slate-500">ONUs Online</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-lg font-bold text-slate-400">{olt.totalOnus - olt.onlineOnus}</p>
                  <p className="text-xs text-slate-500">ONUs Offline</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-lg font-bold text-white">{olt.totalOnus}</p>
                  <p className="text-xs text-slate-500">Total</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'onu' && (
        <div className="card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="table-header text-left py-3 px-4">Serial</th>
                <th className="table-header text-left py-3 px-4">MAC</th>
                <th className="table-header text-left py-3 px-4">OLT</th>
                <th className="table-header text-left py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {(onus as Array<{ id: string; serial: string; macAddress?: string; oltName: string; status: string }> ?? []).map((onu) => (
                <tr key={onu.id} className="table-row">
                  <td className="py-3 px-4 text-sm font-mono text-white">{onu.serial}</td>
                  <td className="py-3 px-4 text-sm font-mono text-slate-400">{onu.macAddress ?? '—'}</td>
                  <td className="py-3 px-4 text-sm text-slate-300">{onu.oltName}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      onu.status === 'Online' ? 'bg-green-900/50 text-green-400' :
                      onu.status === 'Error' ? 'bg-red-900/50 text-red-400' :
                      'bg-slate-800 text-slate-400'
                    }`}>{onu.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'splitter' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(splitters as Array<{ id: string; type: string; capacity: number; location?: string }> ?? []).map((s) => (
            <div key={s.id} className="card">
              <p className="font-semibold text-white">{s.type}</p>
              <p className="text-sm text-slate-400 mt-1">Capacidade: {s.capacity} saídas</p>
              {s.location && <p className="text-xs text-slate-500 mt-1">{s.location}</p>}
            </div>
          ))}
        </div>
      )}

      {tab === 'fiber' && (
        <div className="card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="table-header text-left py-3 px-4">Código</th>
                <th className="table-header text-left py-3 px-4">Tipo</th>
                <th className="table-header text-left py-3 px-4">Fibras</th>
                <th className="table-header text-left py-3 px-4">Origem</th>
                <th className="table-header text-left py-3 px-4">Destino</th>
              </tr>
            </thead>
            <tbody>
              {(fibers as Array<{ id: string; code: string; type?: string; fiberCount: number; origin?: string; destination?: string }> ?? []).map((f) => (
                <tr key={f.id} className="table-row">
                  <td className="py-3 px-4 text-sm font-mono text-white">{f.code}</td>
                  <td className="py-3 px-4 text-sm text-slate-400">{f.type ?? '—'}</td>
                  <td className="py-3 px-4 text-sm text-slate-300">{f.fiberCount}</td>
                  <td className="py-3 px-4 text-sm text-slate-400">{f.origin ?? '—'}</td>
                  <td className="py-3 px-4 text-sm text-slate-400">{f.destination ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
