import { useState, useEffect } from 'react'
import { Users, Wallet, Activity, TrendingUp, Loader2 } from 'lucide-react'
import { dashboardApi } from '../../api/dashboardApi'

const DashboardOverview = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    try {
      setLoading(true)
      const response = await dashboardApi.getStats()
      setStats(response.data)
    } catch (err) {
      console.error('Failed to load dashboard stats:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'No data available'}</p>
          <button
            onClick={loadDashboardStats}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  // Format number with thousand separator
  const formatNumber = (value) => {
    return new Intl.NumberFormat('id-ID').format(value)
  }

  // KPI Cards Data from API
  const kpiCards = [
    {
      title: 'Total Customers',
      value: formatNumber(stats.kpi.totalCustomers),
      change: `+${stats.previousMonth.customerGrowth}% from last month`,
      positive: parseFloat(stats.previousMonth.customerGrowth) >= 0,
      icon: Users,
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Avg. Customer Value',
      value: formatCurrency(stats.kpi.avgCustomerValue),
      change: `+${stats.previousMonth.revenueGrowth}% from last month`,
      positive: parseFloat(stats.previousMonth.revenueGrowth) >= 0,
      icon: Wallet,
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Churn Risk',
      value: `${stats.kpi.churnRisk}%`,
      change: 'High recency customers',
      positive: false,
      icon: Activity,
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
    },
    {
      title: 'Campaign Conv.',
      value: `${stats.kpi.campaignConversion}%`,
      change: 'Email click-through rate',
      positive: true,
      icon: TrendingUp,
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
  ]

  // Segment Distribution from API
  const totalSegmentUsers = Object.values(stats.segments).reduce((sum, count) => sum + count, 0)
  const segmentData = Object.entries(stats.segments).map(([label, users]) => ({
    label: label.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    users,
    color: getSegmentColor(label),
    width: totalSegmentUsers > 0 ? (users / totalSegmentUsers) * 100 : 0
  }))

  function getSegmentColor(segmentName) {
    const colors = {
      'premium-loyalist': 'bg-green-500',
      'rising-stars': 'bg-blue-500',
      'sleeping-regulars': 'bg-purple-500',
      'price-sensitive-one-timers': 'bg-orange-500',
    }
    return colors[segmentName] || 'bg-gray-500'
  }

  // Customer Value Tier Data from API
  const valueTierData = [
    { 
      label: 'Platinum (Top 1%)', 
      users: stats.valueTiers.platinum, 
      color: 'bg-purple-600', 
      width: 100 
    },
    { 
      label: 'Gold (Top 5%)', 
      users: stats.valueTiers.gold, 
      color: 'bg-yellow-500', 
      width: stats.valueTiers.platinum > 0 ? (stats.valueTiers.gold / stats.valueTiers.platinum) * 100 : 100 
    },
    { 
      label: 'Silver (Top 20%)', 
      users: stats.valueTiers.silver, 
      color: 'bg-gray-400', 
      width: stats.valueTiers.platinum > 0 ? (stats.valueTiers.silver / stats.valueTiers.platinum) * 100 : 100 
    },
  ]

  // Transaction Patterns Data from API
  const maxTransaction = Math.max(
    stats.transactionPatterns.bigSpenders,
    stats.transactionPatterns.frequentBuyers,
    stats.transactionPatterns.seasonalBuyers
  )
  
  const transactionData = [
    { 
      label: 'Big Spenders', 
      users: stats.transactionPatterns.bigSpenders, 
      color: 'bg-emerald-500', 
      width: maxTransaction > 0 ? (stats.transactionPatterns.bigSpenders / maxTransaction) * 100 : 0 
    },
    { 
      label: 'Frequent Buyers', 
      users: stats.transactionPatterns.frequentBuyers, 
      color: 'bg-blue-600', 
      width: maxTransaction > 0 ? (stats.transactionPatterns.frequentBuyers / maxTransaction) * 100 : 0 
    },
    { 
      label: 'Seasonal Buyers', 
      users: stats.transactionPatterns.seasonalBuyers, 
      color: 'bg-cyan-500', 
      width: maxTransaction > 0 ? (stats.transactionPatterns.seasonalBuyers / maxTransaction) * 100 : 0 
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Executive Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, here is your CRM overview for today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        {kpiCards.map((card, index) => {
          const Icon = card.icon
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <span className="text-sm text-gray-600">{card.title}</span>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{card.value}</div>
              <div className={`text-sm ${card.positive ? 'text-green-600' : 'text-red-600'}`}>
                {card.change}
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Segment Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Segment Distribution</h2>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
              Detail
            </button>
          </div>
          <div className="space-y-5">
            {segmentData.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">{formatNumber(item.users)} Users</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${item.width}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Value Tier */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Customer Value Tier</h2>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
              Detail
            </button>
          </div>
          <div className="space-y-5">
            {valueTierData.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">{formatNumber(item.users)} Users</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${item.width}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction Patterns */}
        <div className="bg-white rounded-xl p-6 shadow-sm col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Transaction Patterns</h2>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
              Detail
            </button>
          </div>
          <div className="space-y-5">
            {transactionData.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">{formatNumber(item.users)} Users</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${item.width}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardOverview
