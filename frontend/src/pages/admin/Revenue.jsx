import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  getAdminStatsAPI,
  getMonthlyRevenueAPI,
  getRevenueByDesignAPI,
} from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Revenue = () => {
  const [stats, setStats] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [designRevenue, setDesignRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, monthlyRes, designRes] = await Promise.all([
        getAdminStatsAPI(),
        getMonthlyRevenueAPI(),
        getRevenueByDesignAPI(),
      ]);
      setStats(statsRes.data);
      setMonthlyRevenue(monthlyRes.data);
      setDesignRevenue(designRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Revenue</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-lg p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Total Revenue</p>
          <p className="text-3xl font-bold text-green-700 mt-1">
            ₹{(stats?.totalRevenue ?? 0).toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            From {stats?.paidOrders ?? 0} paid orders
          </p>
        </div>
        <div className="bg-red-50 rounded-lg p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Pending Payments</p>
          <p className="text-3xl font-bold text-red-700 mt-1">
            ₹{(stats?.unpaidAmount ?? 0).toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            From {stats?.unpaidOrders ?? 0} unpaid orders
          </p>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h2>
        {monthlyRevenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyRevenue}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-8">No monthly revenue data available.</p>
        )}
      </div>

      {/* Revenue by Design */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Design</h2>
        {designRevenue.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {designRevenue.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.title || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.count ?? 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      ₹{(item.total ?? 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No design revenue data available.</p>
        )}
      </div>
    </div>
  );
};

export default Revenue;
