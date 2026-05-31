import { useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '@/services/api/endpoints'
import { Bell, Check, CheckCheck, AlertTriangle, DollarSign, Package, Ticket } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const TYPE_ICON: Record<string, React.ReactNode> = {
  ticket_opened: <Ticket className="w-4 h-4 text-red-400" />,
  invoice_overdue: <DollarSign className="w-4 h-4 text-amber-400" />,
  stock_low: <Package className="w-4 h-4 text-orange-400" />,
  default: <AlertTriangle className="w-4 h-4 text-slate-400" />,
}

interface Props {
  onClose: () => void
}

export default function NotificationsDropdown({ onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const qc = useQueryClient()

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
  })

  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markAll = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-80 bg-surface-900 border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-semibold text-white">Notificações</span>
          {unreadCount > 0 && (
            <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
            className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Marcar todas
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-14 bg-slate-800 rounded animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center">
            <Bell className="w-8 h-8 mx-auto mb-2 text-slate-700" />
            <p className="text-slate-500 text-sm">Nenhuma notificação</p>
          </div>
        ) : notifications.map(n => (
          <div
            key={n.id}
            className={`flex gap-3 px-4 py-3 border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors ${!n.isRead ? 'bg-primary-600/5' : ''}`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {TYPE_ICON[n.type] ?? TYPE_ICON.default}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${n.isRead ? 'text-slate-400' : 'text-white font-medium'}`}>
                {n.title}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
              <p className="text-xs text-slate-600 mt-1">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: ptBR })}
              </p>
            </div>
            {!n.isRead && (
              <button
                onClick={() => markRead.mutate(n.id)}
                className="flex-shrink-0 p-1 text-slate-600 hover:text-primary-400 transition-colors"
                title="Marcar como lida"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {notifications.length > 0 && (
        <div className="px-4 py-2.5 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-600">
            {format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
          </p>
        </div>
      )}
    </div>
  )
}
