import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getOrderAPI, getMyOrdersAPI, rateOrderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { HiOutlineChevronLeft, HiOutlineCheck, HiOutlineClock } from 'react-icons/hi';

const STATUS_STEPS = ['Pending', 'Cutting', 'Stitching', 'Ready', 'Delivered'];

const TrackOrder = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingForm, setRatingForm] = useState({ rating: 0, review: '' });
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    if (orderId) fetchOrder();
    else fetchActiveOrders();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await getOrderAPI(orderId);
      setOrder(res.data);
    } catch {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveOrders = async () => {
    try {
      setLoading(true);
      const res = await getMyOrdersAPI();
      setActiveOrders(res.data.filter((o) => o.status !== 'Delivered'));
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingSubmit = async () => {
    if (!ratingForm.rating) return toast.error('Please select a rating');
    try {
      setSubmittingRating(true);
      await rateOrderAPI(orderId, ratingForm);
      toast.success('Thank you for your review! ⭐');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  const getStepIndex = (status) => STATUS_STEPS.indexOf(status);

  if (loading) return <LoadingSpinner />;

  // List view — no orderId
  if (!orderId) {
    return (
      <div className="space-y-4 pb-20">
        <div className="flex items-center justify-between px-1">
          <h1 className="text-xl font-bold text-gray-900">Track Order</h1>
        </div>

        {activeOrders.length === 0 ? (
          <EmptyState icon="📦" title="No Active Orders" description="All your orders have been delivered." />
        ) : (
          <div className="space-y-3">
            {activeOrders.map((o) => {
              const idx = getStepIndex(o.status);
              const pct = Math.round((idx / (STATUS_STEPS.length - 1)) * 100);
              return (
                <div key={o._id} onClick={() => navigate(`/customer/track/${o._id}`)}
                  className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-pink-300 active:scale-[0.98] transition-all shadow-sm cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{o.design?.title || 'Custom Design'}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Placed {new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-pink-50 text-pink-600 border border-pink-100">{o.status}</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-500 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5 text-right">Step {idx + 1} of {STATUS_STEPS.length}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (!order) return null;

  const currentIdx = getStepIndex(order.status);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-24">
      {/* Header */}
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
          <HiOutlineChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-900">Order Details</h1>
          <p className="text-xs text-gray-500 font-mono">#{String(order._id).slice(-6).toUpperCase()}</p>
        </div>
        {order.priority === 'Rush' && (
          <span className="px-3 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-full border border-red-100">
            Rush ⚡
          </span>
        )}
      </div>

      {/* Vertical Progress Stepper */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-6 flex items-center gap-2">
          <HiOutlineClock className="text-pink-600" /> Timeline
        </h2>
        <div className="relative pl-2">
          {/* Connecting Line */}
          <div className="absolute left-[15px] top-2 bottom-4 w-0.5 bg-gray-100" />

          <div className="space-y-6">
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = idx <= currentIdx;
              const isCurrent = idx === currentIdx;

              return (
                <div key={step} className="relative flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold z-10 
                                ${isCompleted ? 'bg-pink-500 text-white shadow-md shadow-pink-200' : 'bg-white border-2 border-gray-200 text-gray-300'}
                                ${isCurrent ? 'ring-4 ring-pink-100 scale-110 transition-transform' : ''}
                            `}>
                    {isCompleted ? <HiOutlineCheck className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step}</h4>
                    {isCurrent && <p className="text-xs text-pink-600 font-medium animate-pulse">In Progress...</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Order details */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-4">Summary</h2>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500 text-sm">Design</span>
            <span className="font-semibold text-gray-900 text-sm">{order.design?.title || 'Custom Design'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500 text-sm">Amount</span>
            <span className="font-bold text-pink-600 text-sm">₹{(order.amount ?? 0).toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500 text-sm">Order Date</span>
            <span className="font-medium text-gray-900 text-sm">{new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500 text-sm">Payment</span>
            <span className={`px-2 py-0.5 rounded textxs font-bold ${order.paymentStatus === 'Paid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {order.paymentStatus}
            </span>
          </div>
          {order.dueDate && (
            <div className="flex justify-between py-2">
              <span className="text-gray-500 text-sm">Due Date</span>
              <span className="font-medium text-gray-900 text-sm">{new Date(order.dueDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Admin notes */}
      {order.adminNotes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">📋 Note from Tailor</h2>
          <p className="text-amber-900 text-sm">{order.adminNotes}</p>
        </div>
      )}

      {/* Progress photos / Images */}
      {(order.progressPhotos?.length > 0 || order.sareeImages?.length > 0) && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 mb-4">Gallery</h2>
          <div className="grid grid-cols-3 gap-2">
            {order.design?.image && <img src={order.design.image} className="w-full h-24 object-cover rounded-lg" alt="Design"
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            {order.progressPhotos?.map((p, i) => <img key={i} src={p.url} className="w-full h-24 object-cover rounded-lg" alt="Progress"
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />)}
          </div>
        </div>
      )}

      {/* Rating section */}
      {order.status === 'Delivered' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          {order.rating ? (
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-3">Your Review</h2>
              <div className="flex gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className={`text-2xl ${s <= order.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                ))}
              </div>
              {order.review && <p className="text-gray-600 text-sm italic">"{order.review}"</p>}
              <p className="text-xs text-gray-400 mt-2">{new Date(order.reviewedAt).toLocaleDateString()}</p>
            </div>
          ) : (
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-1">Rate Your Order ⭐</h2>
              <p className="text-sm text-gray-500 mb-4">How was your experience? Your feedback helps us improve.</p>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRatingForm((f) => ({ ...f, rating: star }))}
                    className={`text-3xl transition-all hover:scale-125 ${star <= ratingForm.rating ? 'text-yellow-400' : 'text-gray-200 hover:text-yellow-300'}`}>
                    ★
                  </button>
                ))}
                {ratingForm.rating > 0 && <span className="text-sm text-gray-500 self-center ml-1">{ratingForm.rating}/5</span>}
              </div>
              <textarea
                value={ratingForm.review}
                onChange={(e) => setRatingForm((f) => ({ ...f, review: e.target.value }))}
                rows={3}
                placeholder="Share your experience (optional)..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none"
              />
              <button onClick={handleRatingSubmit} disabled={submittingRating || !ratingForm.rating}
                className="mt-3 px-6 py-3 w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-xl active:scale-[0.98] transition-all disabled:opacity-50">
                {submittingRating ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TrackOrder;
