import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileText, Package, AlertCircle,
  ClipboardList, Wifi, Radio, Boxes, DollarSign, Map,
  LogOut, Wifi as WifiIcon, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '@/features/auth/hooks/useAuthStore'
import { clsx } from 'clsx'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Users, label: 'Clientes', path: '/clients' },
  { icon: FileText, label: 'Contratos', path: '/contracts' },
  { icon: Package, label: 'Planos', path: '/plans' },
  { icon: AlertCircle, label: 'Chamados', path: '/tickets' },
  { icon: ClipboardList, label: 'Ordens de Serviço', path: '/workorders' },
  { icon: Wifi, label: 'Rede FTTH', path: '/network' },
  { icon: Radio, label: 'CTOs', path: '/cto' },
  { icon: Boxes, label: 'Estoque', path: '/inventory' },
  { icon: DollarSign, label: 'Financeiro', path: '/finance' },
  { icon: Map, label: 'Mapa de Rede', path: '/map' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const { user, clearAuth } = useAuthStore()

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  return (
    <aside className="w-64 bg-surface-900 border-r border-slate-800 flex flex-col">
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-600/20 border border-primary-600/30 rounded-xl flex items-center justify-center">
            <WifiIcon className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm">ISP CORE</h1>
            <p className="text-xs text-slate-500">Provedor FTTH</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group',
                isActive
                  ? 'bg-primary-600/20 text-primary-300 border border-primary-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={clsx('w-4 h-4 flex-shrink-0', isActive ? 'text-primary-400' : '')} />
                <span className="flex-1 font-medium">{label}</span>
                {isActive && <ChevronRight className="w-3 h-3 text-primary-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-primary-600/30 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-primary-300">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
