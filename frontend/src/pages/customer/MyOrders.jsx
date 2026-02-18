import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMyOrdersAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { HiOutlineChevronRight, HiOutlineCalendar, HiOutlineCurrencyRupee } from 'react-icons/hi';

const STATUS_STYLES = {
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Cutting: 'bg-blue-100 text-blue-800 border-blue-200',
  Stitching: 'bg-purple-100 text-purple-800 border-purple-200',
  Ready: 'bg-green-100 text-green-800 border-green-200',
  Delivered: 'bg-gray-100 text-gray-800 border-gray-200',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active'); // 'active' or 'past'
  const navigate = useNavigate();

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getMyOrdersAPI();
      setOrders(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(order =>
    filter === 'active'
      ? order.status !== 'Delivered'
      : order.status === 'Delivered'
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <h1 className="text-xl font-bold text-gray-900">My Orders</h1>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-xl">
        {['active', 'past'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all capitalize ${filter === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            {tab} Orders
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No Orders Yet"
          description="Browse designs and place your first order!"
          action={{ label: 'Browse Designs', onClick: () => navigate('/customer/designs') }}
        />
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">No {filter} orders found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              onClick={() => navigate(`/customer/track/${order._id}`)}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-start gap-3">
                  <div className="relative w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <span className="text-xl">👗</span>
                    {(order.design?.image || order.customDesignImage) && (
                      <img src={order.design?.image || order.customDesignImage}
                        className="absolute inset-0 w-full h-full object-cover"
                        alt="Design"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{order.design?.title || 'Custom Design'}</h3>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                      <HiOutlineCalendar className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${STATUS_STYLES[order.status] || 'bg-gray-100'}`}>
                  {order.status}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-1 text-gray-900 font-bold">
                  <HiOutlineCurrencyRupee className="w-4 h-4 text-gray-400" />
                  <span>{(order.amount ?? 0).toLocaleString()}</span>
                  <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded ${order.paymentStatus === 'Paid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                    {order.paymentStatus}
                  </span>
                </div>
                <div className="flex items-center text-xs font-semibold text-primary-600">
                  Track Order <HiOutlineChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
