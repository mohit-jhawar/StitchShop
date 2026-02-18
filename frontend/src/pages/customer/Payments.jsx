import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMyPaymentsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalUnpaid, setTotalUnpaid] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPayments(); }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await getMyPaymentsAPI();
      setPayments(res.data.payments || []);
      setTotalPaid(res.data.totalPaid || 0);
      setTotalUnpaid(res.data.totalUnpaid || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-fuchsia-50 rounded-2xl p-6 border border-pink-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-500 text-sm mt-1">Track your payment history and outstanding balances</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Total Paid</p>
              <p className="text-2xl font-bold text-emerald-700">₹{totalPaid.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-2xl">✅</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 border border-red-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Total Due</p>
              <p className="text-2xl font-bold text-red-700">₹{totalUnpaid.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-2xl">⚠️</div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      {payments.length === 0 ? (
        <EmptyState
          icon="💳"
          title="No Payment Records"
          description="Your payment history will appear here once you place orders."
        />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-50">
              <thead className="bg-gray-50/80">
                <tr>
                  {['Order ID', 'Amount', 'Date', 'Status'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-50">
                {payments.map((payment, index) => (
                  <tr key={payment._id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {payment.order?._id
                        ? `#${payment.order._id.slice(-6).toUpperCase()}`
                        : payment.order
                        ? `#${String(payment.order).slice(-6).toUpperCase()}`
                        : '—'}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-bold text-pink-600">
                      ₹{(payment.amount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleDateString()
                        : payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                        payment.status === 'Paid' || payment.status === 'Completed'
                          ? 'bg-green-100 text-green-700'
                          : payment.status === 'Pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {payment.status || 'Unpaid'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
