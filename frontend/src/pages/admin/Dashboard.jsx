import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getAdminStatsAPI, getMonthlyRevenueAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, revenueRes] = await Promise.all([getAdminStatsAPI(), getMonthlyRevenueAPI()]);
      setStats(statsRes.data);
      setMonthlyRevenue(revenueRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { title: 'Total Orders', value: stats?.totalOrders ?? 0, icon: '📦', color: 'from-indigo-500 to-indigo-600', bg: 'from-indigo-50 to-indigo-100/50', text: 'text-indigo-700', border: 'border-indigo-100' },
    { title: 'Pending', value: stats?.pendingOrders ?? 0, icon: '⏳', color: 'from-amber-500 to-amber-600', bg: 'from-amber-50 to-amber-100/50', text: 'text-amber-700', border: 'border-amber-100' },
    { title: 'Completed', value: stats?.completedOrders ?? 0, icon: '✅', color: 'from-emerald-500 to-emerald-600', bg: 'from-emerald-50 to-emerald-100/50', text: 'text-emerald-700', border: 'border-emerald-100' },
    { title: 'Total Revenue', value: `₹${(stats?.totalRevenue ?? 0).toLocaleString()}`, icon: '💰', color: 'from-violet-500 to-violet-600', bg: 'from-violet-50 to-violet-100/50', text: 'text-violet-700', border: 'border-violet-100' },
    { title: 'Rush Orders', value: stats?.rushOrders ?? 0, icon: '🔴', color: 'from-red-500 to-red-600', bg: 'from-red-50 to-red-100/50', text: 'text-red-700', border: 'border-red-100' },
    { title: 'Avg Rating', value: stats?.avgRating ? `${Number(stats.avgRating).toFixed(1)} ★` : '—', icon: '⭐', color: 'from-yellow-500 to-yellow-600', bg: 'from-yellow-50 to-yellow-100/50', text: 'text-yellow-700', border: 'border-yellow-100' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-violet-50 rounded-2xl p-6 border border-indigo-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your shop's performance</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <div key={card.title} className={`bg-gradient-to-br ${card.bg} border ${card.border} rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow`}>
            <div className="text-2xl mb-2">{card.icon}</div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{card.title}</p>
            <p className={`text-xl font-bold ${card.text} mt-1`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Payment Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Paid Orders</p>
              <p className="text-2xl font-bold text-emerald-700">{stats?.paidOrders ?? 0}</p>
              <p className="text-sm text-emerald-600 mt-1 font-medium">₹{(stats?.paidAmount ?? 0).toLocaleString()} collected</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-2xl">💳</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 border border-red-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Unpaid Orders</p>
              <p className="text-2xl font-bold text-red-700">{stats?.unpaidOrders ?? 0}</p>
              <p className="text-sm text-red-600 mt-1 font-medium">₹{(stats?.unpaidAmount ?? 0).toLocaleString()} pending</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-2xl">⚠️</div>
          </div>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-bold text-gray-900 mb-6">Monthly Revenue</h2>
        {monthlyRevenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyRevenue} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={60}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: '13px' }}
                formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
              />
              <Bar dataKey="revenue" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400 text-sm text-center py-12">No revenue data available yet</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
