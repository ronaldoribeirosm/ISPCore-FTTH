import { useQuery } from '@tanstack/react-query'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import { networkApi } from '@/services/api/endpoints'
import { Map } from 'lucide-react'
import 'leaflet/dist/leaflet.css'

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const ctoIcon = L.divIcon({
  html: `<div style="background:#00B4D8;border:2px solid #fff;border-radius:50%;width:18px;height:18px;"></div>`,
  className: '',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

export default function MapPage() {
  const { data: ctos } = useQuery({
    queryKey: ['ctos'],
    queryFn: networkApi.ctos.list,
  })

  const center: [number, number] = ctos && ctos.length > 0
    ? [Number(ctos[0].latitude), Number(ctos[0].longitude)]
    : [-23.55052, -46.633308]

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Map className="w-6 h-6 text-fiber-400" />
            Mapa de Rede FTTH
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {ctos?.length ?? 0} CTOs mapeadas — OpenStreetMap
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-cyan-400 border border-white" />
            <span className="text-slate-400">CTO</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-400 border border-white" />
            <span className="text-slate-400">Cliente</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-400 border border-white" />
            <span className="text-slate-400">Splitter</span>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden" style={{ height: 'calc(100vh - 220px)' }}>
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%', background: '#0f172a' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {ctos?.map(cto => (
            <Marker key={cto.id} position={[Number(cto.latitude), Number(cto.longitude)]} icon={ctoIcon}>
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{cto.code} — {cto.name}</p>
                  <p className="text-gray-600">{cto.address}</p>
                  <p className="mt-1">
                    <span className="text-green-600">{cto.freePorts} livres</span>
                    {' / '}
                    <span className="text-blue-600">{cto.occupiedPorts} ocupadas</span>
                    {' / '}
                    <span className="text-gray-500">{cto.capacity} total</span>
                  </p>
                </div>
              </Popup>
              <Circle
                center={[Number(cto.latitude), Number(cto.longitude)]}
                radius={200}
                pathOptions={{ color: '#00B4D8', fillColor: '#00B4D8', fillOpacity: 0.05, weight: 1 }}
              />
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
