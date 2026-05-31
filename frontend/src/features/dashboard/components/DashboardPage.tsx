import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/services/api/endpoints'
import {
  Users, AlertCircle, ClipboardList, DollarSign,
  Radio, TrendingUp, Activity
} from 'lucide-react'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler)

const baseScales = {
  x: { ticks: { color: '#64748b' }, grid: { color: '#1e293b' } },
  y: { ticks: { color: '#64748b' }, grid: { color: '#1e293b' }, beginAtZero: true },
}

const chartBase = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } },
  scales: baseScales,
}

const CATEGORY_LABELS: Record<string, string> = {
  NoInternet: 'Sem Internet',
  Slowness: 'Lentidão',
  OnuOffline: 'ONU Offline',
  CableBreak: 'Rompimento',
  Configuration: 'Configuração',
  AddressChange: 'Mudança End.',
  Other: 'Outros',
}

const CATEGORY_COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4', '#10b981', '#f97316', '#64748b']

function StatCard({ icon: Icon, label, value, color, sub }: {
  icon: typeof Users, label: string, value: string | number, color: string, sub?: string
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

const STATUS_LABELS: Record<string, string> = {
  Pending: 'Pendente', Scheduled: 'Agendado', InProgress: 'Em Andamento',
  Completed: 'Concluído', Cancelled: 'Cancelado',
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-operational'],
    queryFn: dashboardApi.operational,
    staleTime: 0,
    refetchInterval: 30_000,
  })

  const { data: charts } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: dashboardApi.charts,
    staleTime: 0,
    refetchInterval: 60_000,
  })

  const revenueData = {
    labels: charts?.revenueByMonth.map(p => p.month) ?? [],
    datasets: [{
      label: 'Receita (R$)',
      data: charts?.revenueByMonth.map(p => p.value) ?? [],
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59,130,246,0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#3b82f6',
    }],
  }

  const ticketCategories = charts?.ticketsByCategory ?? []
  const ticketData = {
    labels: ticketCategories.map(c => CATEGORY_LABELS[c.category] ?? c.category),
    datasets: [{
      data: ticketCategories.map(c => c.count),
      backgroundColor: CATEGORY_COLORS.slice(0, ticketCategories.length),
      borderWidth: 0,
    }],
  }

  const clientGrowthData = {
    labels: charts?.newClientsByMonth.map(p => p.month) ?? [],
    datasets: [{
      label: 'Novos Clientes',
      data: charts?.newClientsByMonth.map(p => p.value) ?? [],
      backgroundColor: 'rgba(0,180,216,0.7)',
      borderRadius: 6,
    }],
  }

  if (isLoading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array(8).fill(0).map((_, i) => (
        <div key={i} className="card h-24 animate-pulse bg-slate-800" />
      ))}
    </div>
  )

  const d = data ?? {
    activeClients: 0, suspendedClients: 0, openTickets: 0, pendingOrders: 0,
    monthlyRevenue: 0, annualRevenue: 0, techniciansInField: 0, availableCtoPorts: 0,
    recentTickets: [], recentOrders: []
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Operacional</h1>
        <p className="text-slate-400 text-sm mt-1">
          {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Clientes Ativos" value={d.activeClients.toLocaleString()} color="bg-green-500/20 text-green-400" />
        <StatCard icon={Users} label="Suspensos" value={d.suspendedClients.toLocaleString()} color="bg-yellow-500/20 text-yellow-400" />
        <StatCard icon={AlertCircle} label="Chamados Abertos" value={d.openTickets.toLocaleString()} color="bg-red-500/20 text-red-400" />
        <StatCard icon={ClipboardList} label="Ordens Pendentes" value={d.pendingOrders.toLocaleString()} color="bg-orange-500/20 text-orange-400" />
        <StatCard icon={DollarSign} label="Receita Mensal" value={`R$ ${d.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} color="bg-primary-600/20 text-primary-400" />
        <StatCard icon={TrendingUp} label="Receita Anual" value={`R$ ${d.annualRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} color="bg-cyan-600/20 text-cyan-400" />
        <StatCard icon={Activity} label="Técnicos em Campo" value={d.techniciansInField.toLocaleString()} color="bg-purple-500/20 text-purple-400" />
        <StatCard icon={Radio} label="Portas CTO Livres" value={d.availableCtoPorts.toLocaleString()} color="bg-cyan-500/20 text-cyan-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Receita Mensal (R$)</h3>
          <div className="h-52">
            {charts ? (
              <Line data={revenueData} options={{
                ...chartBase,
                plugins: {
                  ...chartBase.plugins,
                  tooltip: {
                    callbacks: {
                      label: (ctx: { raw: unknown }) => `R$ ${(ctx.raw as number).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                    },
                  },
                },
              } as never} />
            ) : <div className="h-full bg-slate-800 rounded animate-pulse" />}
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Chamados por Categoria</h3>
          <div className="h-52">
            {charts && ticketCategories.length > 0 ? (
              <Doughnut data={ticketData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12 } },
                },
              } as never} />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-600 text-sm">
                {charts ? 'Nenhum chamado registrado' : <div className="w-full h-full bg-slate-800 rounded animate-pulse" />}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Novos Clientes por Mês</h3>
        <div className="h-48">
          {charts ? (
            <Bar data={clientGrowthData} options={{
              ...chartBase,
              plugins: {
                ...chartBase.plugins,
                tooltip: {
                  callbacks: { label: (ctx: { raw: unknown }) => `${ctx.raw} novos clientes` },
                },
              },
            } as never} />
          ) : <div className="h-full bg-slate-800 rounded animate-pulse" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Últimos Chamados</h3>
          <div className="space-y-2">
            {d.recentTickets.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">Nenhum chamado recente</p>
            ) : d.recentTickets.map(t => (
              <div key={t.id} className="flex items-center gap-3 p-3 bg-surface-950/50 rounded-lg">
                <span className={`badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.clientName}</p>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0">
                  {format(new Date(t.createdAt), 'dd/MM HH:mm')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Últimas Ordens de Serviço</h3>
          <div className="space-y-2">
            {d.recentOrders.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">Nenhuma ordem recente</p>
            ) : d.recentOrders.map(o => (
              <div key={o.id} className="flex items-center gap-3 p-3 bg-surface-950/50 rounded-lg">
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">{o.type}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{o.clientName}</p>
                  <p className="text-xs text-slate-500">{o.technicianName ?? 'Sem técnico'}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  o.status === 'Completed' ? 'bg-green-900/50 text-green-400' :
                  o.status === 'InProgress' ? 'bg-blue-900/50 text-blue-400' :
                  'bg-slate-800 text-slate-400'
                }`}>{STATUS_LABELS[o.status] ?? o.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
