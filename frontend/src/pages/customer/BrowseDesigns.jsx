import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getDesignsAPI, toggleWishlistAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { getImageUrl } from '../../utils/imageUrl';

const ALL_TAGS = ['bridal', 'casual', 'party', 'office', 'designer', 'traditional', 'modern'];

const BrowseDesigns = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDesigns();
    if (user?.likedDesigns) setWishlist(new Set(user.likedDesigns.map((id) => id.toString())));
  }, []);

  const fetchDesigns = async () => {
    try {
      setLoading(true);
      const res = await getDesignsAPI();
      setDesigns(res.data);
    } catch {
      toast.error('Failed to load designs');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWishlist = async (e, designId) => {
    e.stopPropagation();
    try {
      const res = await toggleWishlistAPI(designId);
      const newSet = new Set(res.data.likedDesigns.map((id) => id.toString()));
      setWishlist(newSet);
      toast.success(newSet.has(designId.toString()) ? '❤️ Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const clearFilters = () => { setSearchTerm(''); setSelectedTag(''); setPriceRange({ min: '', max: '' }); };

  const filtered = designs.filter((d) => {
    const search = searchTerm.toLowerCase();
    const matchSearch = !search || d.title.toLowerCase().includes(search) || d.description?.toLowerCase().includes(search);
    const matchTag = !selectedTag || d.tags?.includes(selectedTag);
    const matchMin = !priceRange.min || d.price >= Number(priceRange.min);
    const matchMax = !priceRange.max || d.price <= Number(priceRange.max);
    return matchSearch && matchTag && matchMin && matchMax;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-fuchsia-50 rounded-2xl p-6 border border-pink-100 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Browse Designs</h1>
        <p className="text-gray-500 text-sm mt-1">Choose from our curated blouse designs and place your order instantly</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search designs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent bg-gray-50 focus:bg-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Price:</span>
            <input type="number" placeholder="Min ₹" value={priceRange.min}
              onChange={(e) => setPriceRange((p) => ({ ...p, min: e.target.value }))}
              className="w-24 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 bg-gray-50" />
            <span className="text-gray-400">–</span>
            <input type="number" placeholder="Max ₹" value={priceRange.max}
              onChange={(e) => setPriceRange((p) => ({ ...p, max: e.target.value }))}
              className="w-24 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 bg-gray-50" />
          </div>
          {(searchTerm || selectedTag || priceRange.min || priceRange.max) && (
            <button onClick={clearFilters} className="text-xs text-pink-600 hover:text-pink-700 font-medium px-3 py-2 border border-pink-200 rounded-xl hover:bg-pink-50 transition-colors">
              Clear filters
            </button>
          )}
        </div>

        {/* Tag pills */}
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setSelectedTag('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${!selectedTag ? 'bg-pink-600 text-white border-pink-600 shadow-sm' : 'border-gray-200 text-gray-600 hover:border-pink-300 hover:text-pink-600'}`}>
            All
          </button>
          {ALL_TAGS.map((tag) => (
            <button key={tag} onClick={() => setSelectedTag(tag === selectedTag ? '' : tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border capitalize transition-all ${selectedTag === tag ? 'bg-pink-600 text-white border-pink-600 shadow-sm' : 'border-gray-200 text-gray-600 hover:border-pink-300 hover:text-pink-600'}`}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-gray-500 px-1">
        <span className="font-semibold text-gray-800">{filtered.length}</span> design{filtered.length !== 1 ? 's' : ''} found
        {wishlist.size > 0 && <span className="ml-3 text-pink-500">❤️ {wishlist.size} in wishlist</span>}
      </p>

      {filtered.length === 0 ? (
        <EmptyState icon="🎨" title="No designs found" description="Try adjusting your filters or search term." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((design) => {
            const isLiked = wishlist.has(design._id.toString());
            return (
              <div key={design._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-250 group">
                <div className="relative overflow-hidden">
                  <div className="w-full h-52 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
                    <span className="text-5xl">🎨</span>
                  </div>
                  {design.image && (
                    <img src={getImageUrl(design.image)} alt={design.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  )}

                  {/* Wishlist heart */}
                  <button onClick={(e) => handleToggleWishlist(e, design._id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:scale-110 transition-transform">
                    <svg className={`w-5 h-5 transition-colors ${isLiked ? 'fill-pink-500 text-pink-500' : 'fill-none text-gray-300 hover:text-pink-400'}`}
                      viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>

                  {/* Tags overlay */}
                  {design.tags?.length > 0 && (
                    <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap">
                      {design.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="px-2 py-0.5 bg-black/50 backdrop-blur-sm text-white text-xs rounded-full capitalize font-medium">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="text-base font-bold text-gray-900 truncate">{design.title}</h3>
                  <p className="text-pink-600 font-bold text-lg mt-0.5">₹{design.price?.toLocaleString()}</p>
                  {design.description && (
                    <p className="text-gray-500 text-sm mt-1 line-clamp-2 leading-relaxed">{design.description}</p>
                  )}
                  <button onClick={() => navigate(`/customer/order/${design._id}`)}
                    className="mt-4 w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-sm hover:shadow-md text-sm">
                    Order Now →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BrowseDesigns;
