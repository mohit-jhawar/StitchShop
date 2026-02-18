import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getCustomerStatsAPI, getMyOrdersAPI } from '../../services/api'; // Added getMyOrdersAPI
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineChevronRight } from 'react-icons/hi';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrder, setRecentOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes] = await Promise.all([
        getCustomerStatsAPI(),
        getMyOrdersAPI() // Fetch orders to get the most recent one
      ]);
      setStats(statsRes.data);
      if (ordersRes.data && ordersRes.data.length > 0) {
        setRecentOrder(ordersRes.data[0]); // Assuming API returns sorted, otherwise sort by date
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { title: 'Total Orders', value: stats?.totalOrders ?? 0, icon: '📦', bg: 'bg-pink-50', text: 'text-pink-600' },
    { title: 'Active', value: stats?.activeOrders ?? 0, icon: '🪡', bg: 'bg-purple-50', text: 'text-purple-600' },
    { title: 'Completed', value: stats?.completedOrders ?? 0, icon: '✅', bg: 'bg-green-50', text: 'text-green-600' },
    { title: 'Due', value: `₹${(stats?.dueAmount ?? 0).toLocaleString()}`, icon: '💳', bg: 'bg-amber-50', text: 'text-amber-600' },
  ];

  const quickActions = [
    { label: 'New Order', icon: '✨', path: '/customer/designs', color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Custom', icon: '✏️', path: '/customer/custom-order', color: 'bg-fuchsia-50 text-fuchsia-600' },
    { label: 'Track', icon: '📍', path: '/customer/track', color: 'bg-orange-50 text-orange-600' },
    { label: 'Payments', icon: '💰', path: '/customer/payments', color: 'bg-teal-50 text-teal-600' },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-500 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10">
          <p className="text-pink-100 text-xs font-medium uppercase tracking-wider">Welcome back</p>
          <h1 className="text-xl font-bold mt-0.5">{user?.name?.split(' ')[0]} 👋</h1>
          {recentOrder ? (
            <div className="mt-4 bg-white/10 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-white/20 transition-colors"
              onClick={() => navigate(`/customer/track/${recentOrder._id}`)}>
              <div>
                <p className="text-xs text-pink-100">Latest Order Status</p>
                <p className="font-semibold text-sm flex items-center gap-2">
                  {recentOrder.design?.title || 'Custom Order'}
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[10px]">{recentOrder.status}</span>
                </p>
              </div>
              <HiOutlineChevronRight className="w-5 h-5 text-pink-100" />
            </div>
          ) : (
            <button onClick={() => navigate('/customer/designs')}
              className="mt-4 bg-white text-pink-600 px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-pink-50 transition-colors">
              Start Your First Order
            </button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((card) => (
          <div key={card.title} className={`${card.bg} rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm`}>
            <span className="text-2xl mb-1">{card.icon}</span>
            <p className={`text-xl font-bold ${card.text}`}>{card.value}</p>
            <p className="text-xs text-gray-500 font-medium">{card.title}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-bold text-gray-900 mb-3 px-1">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => (
            <button key={action.label} onClick={() => navigate(action.path)}
              className="flex flex-col items-center gap-2 p-2"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${action.color}`}>
                {action.icon}
              </div>
              <span className="text-xs font-medium text-gray-600">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity / Promo Placeholder */}
      <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-2xl p-5 text-white shadow-md">
        <h3 className="font-bold text-lg mb-1">Refer a Friend 🎁</h3>
        <p className="text-sm text-violet-100 mb-3">Get 10% off your next stitching order.</p>
        <button className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-white/30 transition-colors">
          Invite Now
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
