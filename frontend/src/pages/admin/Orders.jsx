import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  getAllOrdersAPI, updateOrderAPI, deleteOrderAPI, adminCreateOrderAPI,
  getCustomersAPI, getDesignsAPI, exportOrdersAPI,
  addProgressPhotoAPI, deleteProgressPhotoAPI,
} from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const STATUS_OPTIONS = ['Pending', 'Cutting', 'Stitching', 'Ready', 'Delivered'];
const PAYMENT_OPTIONS = ['Paid', 'Unpaid'];
const PRIORITY_OPTIONS = ['Normal', 'Rush'];

const statusBadge = (s) => ({ Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200', Cutting: 'bg-orange-100 text-orange-800 border-orange-200', Stitching: 'bg-purple-100 text-purple-800 border-purple-200', Ready: 'bg-blue-100 text-blue-800 border-blue-200', Delivered: 'bg-green-100 text-green-800 border-green-200' }[s] || 'bg-gray-100 text-gray-800');
const paymentBadge = (s) => s === 'Paid' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [designs, setDesigns] = useState([]);

  // Modals
  const [editModal, setEditModal] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [editForm, setEditForm] = useState({ status: '', paymentStatus: '', adminNotes: '', dueDate: '', amount: '', priority: 'Normal' });
  const [createForm, setCreateForm] = useState({ customer: '', design: '', status: 'Pending', paymentStatus: 'Unpaid', priority: 'Normal', amount: '', dueDate: '', adminNotes: '' });

  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', confirmLabel: 'Delete', onConfirm: () => {} });
  const openConfirm = (opts) => setConfirm({ open: true, confirmLabel: 'Delete', ...opts });
  const closeConfirm = () => setConfirm((c) => ({ ...c, open: false }));

  // Progress photo upload
  const [photoFile, setPhotoFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => { fetchOrders(); }, [statusFilter, priorityFilter]);
  useEffect(() => {
    Promise.all([getCustomersAPI(), getDesignsAPI()]).then(([c, d]) => {
      setCustomers(c.data); setDesigns(d.data);
    }).catch(() => {});
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;
      const res = await getAllOrdersAPI(params);
      setOrders(res.data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  const openEdit = (order) => {
    setSelectedOrder(order);
    setEditForm({ status: order.status, paymentStatus: order.paymentStatus, adminNotes: order.adminNotes || '', dueDate: order.dueDate ? order.dueDate.split('T')[0] : '', amount: order.amount, priority: order.priority || 'Normal' });
    setEditModal(true);
  };

  const openDetail = (order) => { setSelectedOrder(order); setDetailModal(true); setPhotoFile(null); setPhotoCaption(''); };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try { setSaving(true); await updateOrderAPI(selectedOrder._id, editForm); toast.success('Order updated'); setEditModal(false); fetchOrders(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
    finally { setSaving(false); }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try { setSaving(true); await adminCreateOrderAPI(createForm); toast.success('Order created'); setCreateModal(false); setCreateForm({ customer: '', design: '', status: 'Pending', paymentStatus: 'Unpaid', priority: 'Normal', amount: '', dueDate: '', adminNotes: '' }); fetchOrders(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to create'); }
    finally { setSaving(false); }
  };

  const handleDelete = (order) => {
    openConfirm({
      title: 'Delete Order',
      message: `Permanently delete the order for ${order.customer?.name || 'this customer'}? All related payment records will also be removed.`,
      onConfirm: async () => {
        try { await deleteOrderAPI(order._id); toast.success('Order deleted'); fetchOrders(); }
        catch { toast.error('Failed to delete'); }
      },
    });
  };

  const handleExport = async () => {
    try {
      const res = await exportOrdersAPI();
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a'); a.href = url; a.download = `orders-${Date.now()}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast.success('Orders exported!');
    } catch { toast.error('Export failed'); }
  };

  const handleAddPhoto = async () => {
    if (!photoFile) return toast.error('Select a photo first');
    try {
      setUploadingPhoto(true);
      const fd = new FormData(); fd.append('photo', photoFile); fd.append('caption', photoCaption);
      const res = await addProgressPhotoAPI(selectedOrder._id, fd);
      setSelectedOrder(res.data);
      setPhotoFile(null); setPhotoCaption('');
      toast.success('Progress photo added!');
      fetchOrders();
    } catch { toast.error('Failed to upload photo'); }
    finally { setUploadingPhoto(false); }
  };

  const handleDeletePhoto = (idx) => {
    openConfirm({
      title: 'Remove Photo',
      message: 'Remove this progress photo? This cannot be undone.',
      confirmLabel: 'Remove',
      onConfirm: async () => {
        try {
          const res = await deleteProgressPhotoAPI(selectedOrder._id, idx);
          setSelectedOrder(res.data);
          toast.success('Photo removed');
          fetchOrders();
        } catch { toast.error('Failed to remove photo'); }
      },
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 rounded-2xl p-6 border border-blue-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
            <p className="text-gray-500 text-sm mt-1">Track, update, and manage all customer orders</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
              <option value="All">All Priority</option>
              <option value="Rush">🔴 Rush</option>
              <option value="Normal">Normal</option>
            </select>
            <button onClick={handleExport}
              className="px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors">
              ↓ Export CSV
            </button>
            <button onClick={() => setCreateModal(true)}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm transition-colors">
              + New Order
            </button>
          </div>
        </div>
      </div>

      {/* Orders table */}
      {orders.length === 0 ? (
        <EmptyState icon="📋" title="No orders found" description="No orders match the selected filter." />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-50">
              <thead className="bg-gray-50/60">
                <tr>
                  {['Order', 'Design', 'Amount', 'Status', 'Payment', 'Priority', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order._id} className="group hover:bg-blue-50/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs flex-shrink-0">
                          {order._id.slice(-3).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{order.customer?.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                          {order.dueDate && <p className="text-xs text-amber-600 font-medium">Due: {new Date(order.dueDate).toLocaleDateString()}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700 font-medium">{order.design?.title || 'Custom Design'}</td>
                    <td className="px-5 py-4 text-sm font-bold text-gray-900">₹{order.amount?.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusBadge(order.status)}`}>{order.status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${paymentBadge(order.paymentStatus)}`}>{order.paymentStatus}</span>
                    </td>
                    <td className="px-5 py-4">
                      {order.priority === 'Rush' ? (
                        <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-red-100 text-red-700 border border-red-200">🔴 Rush</span>
                      ) : (
                        <span className="text-xs text-gray-400">Normal</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(order)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                        </button>
                        <button onClick={() => openDetail(order)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Photos & Timeline">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/></svg>
                        </button>
                        <button onClick={() => handleDelete(order)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog {...confirm} onClose={closeConfirm} />

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setEditModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Edit Order</h3>
              <button onClick={() => setEditModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Status</label>
                  <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full rounded-xl border-gray-200 text-sm focus:ring-indigo-500 py-2.5 px-3 border focus:outline-none focus:ring-2">
                    {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Payment</label>
                  <select value={editForm.paymentStatus} onChange={(e) => setEditForm({ ...editForm, paymentStatus: e.target.value })}
                    className="w-full rounded-xl border-gray-200 text-sm focus:ring-indigo-500 py-2.5 px-3 border focus:outline-none focus:ring-2">
                    {PAYMENT_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Amount (₹)</label>
                  <input type="number" value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Priority</label>
                  <select value={editForm.priority} onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                    className="w-full rounded-xl border-gray-200 text-sm focus:ring-indigo-500 py-2.5 px-3 border focus:outline-none focus:ring-2">
                    {PRIORITY_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Due Date</label>
                  <input type="date" value={editForm.dueDate} onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Admin Notes</label>
                <textarea value={editForm.adminNotes} onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
                  rows={3} placeholder="Internal notes for this order..."
                  className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={saving}
                  className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal — Photos & Timeline */}
      {detailModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setDetailModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10">
              <h3 className="text-lg font-bold text-gray-800">Photos & Timeline — {selectedOrder.customer?.name}</h3>
              <button onClick={() => setDetailModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6 space-y-6">
              {/* Upload progress photo */}
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-bold text-gray-700">📸 Add Progress Photo</h4>
                <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])}
                  className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-medium hover:file:bg-indigo-100" />
                <input type="text" placeholder="Caption (optional)" value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                <button onClick={handleAddPhoto} disabled={!photoFile || uploadingPhoto}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                  {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                </button>
              </div>

              {/* Existing progress photos */}
              {selectedOrder.progressPhotos?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Progress Photos ({selectedOrder.progressPhotos.length})</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedOrder.progressPhotos.map((photo, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-100">
                        <img src={photo.url} alt={`Progress ${idx + 1}`} className="w-full h-32 object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        {photo.caption && <p className="text-xs px-2 py-1 bg-gray-50 text-gray-600">{photo.caption}</p>}
                        <button onClick={() => handleDeletePhoto(idx)}
                          className="absolute top-1.5 right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Saree & custom design images */}
              {(selectedOrder.sareeImages?.length > 0 || selectedOrder.customDesignImage) && (
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Customer Images</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedOrder.customDesignImage && (
                      <div className="rounded-xl overflow-hidden border border-gray-100">
                        <img src={selectedOrder.customDesignImage} alt="Custom Design" className="w-full h-32 object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        <p className="text-xs px-2 py-1 bg-gray-50 text-gray-500">Custom Design</p>
                      </div>
                    )}
                    {selectedOrder.sareeImages?.map((img, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-gray-100">
                        <img src={img} alt={`Saree ${idx + 1}`} className="w-full h-32 object-cover"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        <p className="text-xs px-2 py-1 bg-gray-50 text-gray-500">Saree {idx + 1}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {selectedOrder.timeline?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-gray-700 mb-3">📋 Timeline</h4>
                  <div className="relative pl-5 space-y-3">
                    <div className="absolute left-1.5 top-0 bottom-0 w-px bg-indigo-100" />
                    {[...selectedOrder.timeline].reverse().map((entry, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-400 border-2 border-white" />
                        <p className="text-sm font-semibold text-gray-800">{entry.event}</p>
                        {entry.note && <p className="text-xs text-gray-500">{entry.note}</p>}
                        <p className="text-xs text-gray-400">{new Date(entry.date).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer rating */}
              {selectedOrder.rating && (
                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                  <h4 className="text-sm font-bold text-yellow-800 mb-2">Customer Review</h4>
                  <div className="flex gap-0.5 mb-1">
                    {[1,2,3,4,5].map((s) => <span key={s} className={`text-xl ${s <= selectedOrder.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>)}
                  </div>
                  {selectedOrder.review && <p className="text-sm text-yellow-900 italic">"{selectedOrder.review}"</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {createModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setCreateModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create New Order</h3>
              <button onClick={() => setCreateModal(false)} className="text-white/80 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Customer *</label>
                <select value={createForm.customer} onChange={(e) => setCreateForm({ ...createForm, customer: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                  <option value="">Select customer…</option>
                  {customers.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Design (optional)</label>
                  <select value={createForm.design} onChange={(e) => setCreateForm({ ...createForm, design: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Custom / None</option>
                    {designs.map((d) => <option key={d._id} value={d._id}>{d.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Amount (₹) *</label>
                  <input type="number" value={createForm.amount} onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Status</label>
                  <select value={createForm.status} onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Payment</label>
                  <select value={createForm.paymentStatus} onChange={(e) => setCreateForm({ ...createForm, paymentStatus: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {PAYMENT_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Priority</label>
                  <select value={createForm.priority} onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {PRIORITY_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Due Date</label>
                  <input type="date" value={createForm.dueDate} onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Notes</label>
                <textarea value={createForm.adminNotes} onChange={(e) => setCreateForm({ ...createForm, adminNotes: e.target.value })}
                  rows={2} placeholder="Measurements, special instructions…"
                  className="w-full rounded-xl border border-gray-200 text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={saving}
                  className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? 'Creating...' : 'Create Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
