import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useAuthStore } from '@/features/auth/hooks/useAuthStore'
import { useQuery } from '@tanstack/react-query'
import { notificationsApi } from '@/services/api/endpoints'
import NotificationsDropdown from './NotificationsDropdown'

export default function Header() {
  const user = useAuthStore((s) => s.user)
  const [showNotifications, setShowNotifications] = useState(false)

  const { data: countData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: notificationsApi.unreadCount,
    refetchInterval: 30_000,
  })

  const unreadCount = countData?.count ?? 0

  return (
    <header className="h-14 bg-surface-900 border-b border-slate-800 flex items-center px-6 gap-4">
      <div className="flex-1" />

      <div className="flex items-center gap-3 ml-auto">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(v => !v)}
            className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[14px] h-[14px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <NotificationsDropdown onClose={() => setShowNotifications(false)} />
          )}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <div className="w-8 h-8 bg-primary-600/30 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-primary-300">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="hidden md:block">
            <p className="text-white font-medium text-xs leading-none">{user?.name}</p>
            <p className="text-slate-500 text-xs mt-0.5">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
