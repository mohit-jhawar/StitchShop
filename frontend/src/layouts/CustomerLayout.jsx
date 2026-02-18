import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineViewGrid, HiOutlineScissors, HiOutlinePencilAlt,
  HiOutlineShoppingCart, HiOutlineLocationMarker, HiOutlineCreditCard,
  HiOutlineUser, HiOutlineLogout, HiOutlineMenu, HiOutlineX,
} from 'react-icons/hi';

const navItems = [
  { path: '/customer', icon: HiOutlineViewGrid, label: 'Home' },
  { path: '/customer/designs', icon: HiOutlineScissors, label: 'Designs' },
  { path: '/customer/orders', icon: HiOutlineShoppingCart, label: 'Orders' },
  { path: '/customer/track', icon: HiOutlineLocationMarker, label: 'Track' },
  { path: '/customer/profile', icon: HiOutlineUser, label: 'Profile' },
];

const desktopNavItems = [
  ...navItems,
  { path: '/customer/custom-order', icon: HiOutlinePencilAlt, label: 'Custom Design' },
  { path: '/customer/payments', icon: HiOutlineCreditCard, label: 'Payments' },
];

const CustomerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-safe">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== '/customer' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                <item.icon className={`h-6 w-6 ${isActive ? 'fill-current' : 'stroke-current'}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200`}>
        <div className="flex items-center justify-center h-16 border-b border-gray-100">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-rose-500 bg-clip-text text-transparent">
            Stitch Shop
          </h1>
        </div>

        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {desktopNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
          >
            <HiOutlineLogout className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 bg-white border-b border-gray-200 items-center justify-between px-8">
          <h2 className="text-lg font-semibold text-gray-800">
            Welcome back, {user?.name?.split(' ')[0]}
          </h2>
          <div className="flex items-center gap-4">
            {/* Add notifications or other header items here */}
          </div>
        </header>

        {/* Mobile Header (Optional: Can be removed if bottom nav is enough, but title is good) */}
        <header className="lg:hidden h-14 bg-white border-b border-gray-200 flex items-center justify-center px-4 sticky top-0 z-40">
          <span className="font-bold text-lg text-gray-900">Stitch Shop</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 pb-24 lg:p-8 bg-gray-50/50">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
