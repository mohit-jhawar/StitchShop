import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api, { getDesignsAPI, deleteDesignAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { getImageUrl } from '../../utils/imageUrl';

const ALL_TAGS = ['bridal', 'casual', 'party', 'office', 'designer', 'traditional', 'modern'];

const Designs = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDesign, setEditingDesign] = useState(null);
  const [form, setForm] = useState({ title: '', price: '', description: '', tags: [], image: null });
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', confirmLabel: 'Delete', onConfirm: () => { } });
  const openConfirm = (opts) => setConfirm({ open: true, confirmLabel: 'Delete', ...opts });
  const closeConfirm = () => setConfirm((c) => ({ ...c, open: false }));

  useEffect(() => { fetchDesigns(); }, []);

  const fetchDesigns = async () => {
    try {
      setLoading(true);
      const res = await getDesignsAPI();
      setDesigns(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load designs');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingDesign(null);
    setForm({ title: '', price: '', description: '', tags: [], image: null });
    setShowModal(true);
  };

  const openEditModal = (design) => {
    setEditingDesign(design);
    setForm({
      title: design.title || '',
      price: design.price || '',
      description: design.description || '',
      tags: design.tags || [],
      image: null,
    });
    setShowModal(true);
  };

  const toggleTag = (tag) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('price', form.price);
      formData.append('description', form.description);
      formData.append('tags', form.tags.join(','));
      if (form.image) formData.append('image', form.image);

      if (editingDesign) {
        await api.put(`/designs/${editingDesign._id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Design updated successfully');
      } else {
        await api.post('/designs', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Design created successfully');
      }
      setShowModal(false);
      fetchDesigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save design');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (design) => {
    openConfirm({
      title: 'Delete Design',
      message: `Delete "${design.title}"? This cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteDesignAPI(design._id);
          toast.success('Design deleted');
          fetchDesigns();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete design');
        }
      },
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-violet-50 rounded-2xl p-6 border border-indigo-100 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Designs</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your blouse design catalogue</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl shadow-sm hover:shadow-md transition-all"
        >
          + Add Design
        </button>
      </div>

      {designs.length === 0 ? (
        <EmptyState icon="🎨" title="No designs yet" description="Add your first design to get started." action={{ label: 'Add Design', onClick: openAddModal }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {designs.map((design) => (
            <div key={design._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="relative overflow-hidden">
                <div className="w-full h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                  <span className="text-5xl">🎨</span>
                </div>
                {design.image && (
                  <img src={getImageUrl(design.image)} alt={design.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                )}
                {/* Tag overlay */}
                {design.tags?.length > 0 && (
                  <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap">
                    {design.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-black/50 backdrop-blur-sm text-white text-xs rounded-full capitalize font-medium">{tag}</span>
                    ))}
                    {design.tags.length > 2 && (
                      <span className="px-2 py-0.5 bg-black/50 backdrop-blur-sm text-white text-xs rounded-full font-medium">+{design.tags.length - 2}</span>
                    )}
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-base font-bold text-gray-900 truncate">{design.title}</h3>
                <p className="text-indigo-600 font-bold text-lg mt-0.5">₹{design.price?.toLocaleString()}</p>
                {design.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">{design.description}</p>
                )}
                <div className="flex gap-2 mt-4">
                  <button onClick={() => openEditModal(design)}
                    className="flex-1 px-3 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(design)}
                    className="flex-1 px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog {...confirm} onClose={closeConfirm} />

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editingDesign ? 'Edit Design' : 'Add Design'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input type="text" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white"
                  required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (₹)</label>
                <input type="number" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white"
                  required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white resize-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_TAGS.map((tag) => (
                    <button key={tag} type="button" onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border capitalize transition-all ${form.tags.includes(tag)
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                        }`}>
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Image {editingDesign ? '(leave blank to keep existing)' : '*'}
                </label>
                <input type="file" accept="image/*"
                  onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                  className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  {...(!editingDesign ? { required: true } : {})} />
                {editingDesign?.image && !form.image && (
                  <img src={getImageUrl(editingDesign.image)} alt="Current" className="mt-2 h-16 w-16 object-cover rounded-lg border border-gray-200"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl disabled:opacity-50 transition-all">
                  {saving ? 'Saving...' : editingDesign ? 'Update Design' : 'Create Design'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Designs;
