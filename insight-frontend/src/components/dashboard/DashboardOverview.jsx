import { useState, useEffect } from 'react'
import { Users, Wallet, Activity, TrendingUp, Loader2, X, ChevronRight } from 'lucide-react'
import { dashboardApi } from '../../api/dashboardApi'

const DashboardOverview = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)
  const [detailModal, setDetailModal] = useState({ isOpen: false, type: null, data: null })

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

  // Handle detail modal
  const openDetailModal = (type, data) => {
    setDetailModal({ isOpen: true, type, data })
  }

  const closeDetailModal = () => {
    setDetailModal({ isOpen: false, type: null, data: null })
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
  const segmentData = Object.entries(stats.segments)
    .map(([label, users]) => ({
      label: label.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      users,
      color: getSegmentColor(label),
      width: totalSegmentUsers > 0 ? (users / totalSegmentUsers) * 100 : 0
    }))
    .sort((a, b) => b.users - a.users) // Sort by users count descending

  function getSegmentColor(segmentName) {
    const colors = {
      'premium-loyalist': 'bg-green-500',
      'premium loyalist': 'bg-green-500',
      'rising-stars': 'bg-blue-500',
      'rising stars': 'bg-blue-500',
      'sleeping-regulars': 'bg-purple-500',
      'sleeping regulars': 'bg-purple-500',
      'price-sensitive-one-timers': 'bg-orange-500',
      'price sensitive one timers': 'bg-orange-500',
    }
    return colors[segmentName.toLowerCase()] || 'bg-gray-500'
  }

  // Customer Value Tier Data from API
  const totalValueTierUsers = stats.valueTiers.platinum + stats.valueTiers.gold + stats.valueTiers.silver
  const valueTierData = [
    { 
      label: 'Platinum (Top 1%)', 
      users: stats.valueTiers.platinum, 
      color: 'bg-purple-600', 
      width: totalValueTierUsers > 0 ? (stats.valueTiers.platinum / totalValueTierUsers) * 100 : 0
    },
    { 
      label: 'Gold (Top 5%)', 
      users: stats.valueTiers.gold, 
      color: 'bg-yellow-500', 
      width: totalValueTierUsers > 0 ? (stats.valueTiers.gold / totalValueTierUsers) * 100 : 0
    },
    { 
      label: 'Silver (Top 20%)', 
      users: stats.valueTiers.silver, 
      color: 'bg-gray-400', 
      width: totalValueTierUsers > 0 ? (stats.valueTiers.silver / totalValueTierUsers) * 100 : 0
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
            <button 
              onClick={() => openDetailModal('segments', segmentData)}
              className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline"
            >
              Detail
            </button>
          </div>
          <div className="space-y-5">
            {segmentData.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">
                    {formatNumber(item.users)} ({item.width.toFixed(1)}%)
                  </span>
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
            <button 
              onClick={() => openDetailModal('valueTiers', valueTierData)}
              className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline"
            >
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
            <button 
              onClick={() => openDetailModal('transactions', transactionData)}
              className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline"
            >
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

      {/* Detail Modal */}
      {detailModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                {detailModal.type === 'segments' && 'Segment Distribution Detail'}
                {detailModal.type === 'valueTiers' && 'Customer Value Tier Detail'}
                {detailModal.type === 'transactions' && 'Transaction Patterns Detail'}
              </h3>
              <button
                onClick={closeDetailModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
              {detailModal.type === 'segments' && (
                <div className="space-y-6">
                  <p className="text-gray-600 mb-4">
                    Distribusi pelanggan berdasarkan segmentasi RFM (Recency, Frequency, Monetary).
                  </p>
                  <div className="space-y-4">
                    {detailModal.data.map((item, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded ${item.color}`} />
                            <span className="font-semibold text-gray-900">{item.label}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-600">
                            {formatNumber(item.users)} users ({item.width.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-4">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${item.width}%` }}
                          />
                        </div>
                        <div className="mt-3 text-sm text-gray-600">
                          {item.label.includes('Premium') && '💎 Pelanggan setia dengan pembelian tinggi'}
                          {item.label.includes('Rising') && '⭐ Pelanggan baru yang potensial'}
                          {item.label.includes('Sleeping') && '😴 Pelanggan reguler yang mulai tidak aktif'}
                          {item.label.includes('Price') && '💰 Pelanggan sensitif harga dengan pembelian satu kali'}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Total:</strong> {formatNumber(totalSegmentUsers)} pelanggan tersegmentasi
                    </p>
                  </div>
                </div>
              )}

              {detailModal.type === 'valueTiers' && (
                <div className="space-y-6">
                  <p className="text-gray-600 mb-4">
                    Klasifikasi pelanggan berdasarkan nilai transaksi (monetary value).
                  </p>
                  <div className="space-y-4">
                    {detailModal.data.map((item, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded ${item.color}`} />
                            <span className="font-semibold text-gray-900">{item.label}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-600">
                            {formatNumber(item.users)} users ({item.width.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-4">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${item.width}%` }}
                          />
                        </div>
                        <div className="mt-3 text-sm text-gray-600">
                          {item.label.includes('Platinum') && '👑 Pelanggan dengan nilai transaksi tertinggi (Top 1%)'}
                          {item.label.includes('Gold') && '🥇 Pelanggan dengan nilai transaksi tinggi (Top 5%)'}
                          {item.label.includes('Silver') && '🥈 Pelanggan dengan nilai transaksi menengah (Top 20%)'}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-purple-800">
                      <strong>Strategi:</strong> Fokus pada retention untuk tier Platinum & Gold, dan upselling untuk tier Silver.
                    </p>
                  </div>
                </div>
              )}

              {detailModal.type === 'transactions' && (
                <div className="space-y-6">
                  <p className="text-gray-600 mb-4">
                    Pola perilaku transaksi pelanggan berdasarkan frequency dan monetary value.
                  </p>
                  <div className="space-y-4">
                    {detailModal.data.map((item, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded ${item.color}`} />
                            <span className="font-semibold text-gray-900">{item.label}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-600">
                            {formatNumber(item.users)} users
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-4">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${item.width}%` }}
                          />
                        </div>
                        <div className="mt-3 text-sm text-gray-600">
                          {item.label.includes('Big Spenders') && '💵 Pelanggan dengan nilai transaksi di atas rata-rata (>2x avg)'}
                          {item.label.includes('Frequent') && '🔄 Pelanggan dengan frekuensi pembelian tinggi (>5 transaksi)'}
                          {item.label.includes('Seasonal') && '📅 Pelanggan dengan pembelian terbatas/musiman (1-3 transaksi)'}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
                    <p className="text-sm text-emerald-800">
                      <strong>Insight:</strong> Big Spenders membutuhkan program loyalty premium, Frequent Buyers cocok untuk rewards program, Seasonal Buyers perlu kampanye retargeting.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={closeDetailModal}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardOverview
