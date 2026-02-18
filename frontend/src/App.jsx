import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import CustomerLayout from './layouts/CustomerLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminCustomers from './pages/admin/Customers';
import AdminOrders from './pages/admin/Orders';
import AdminDesigns from './pages/admin/Designs';
import AdminRevenue from './pages/admin/Revenue';
import AdminPayments from './pages/admin/Payments';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import BrowseDesigns from './pages/customer/BrowseDesigns';
import OrderFromDesign from './pages/customer/OrderFromDesign';
import CustomOrder from './pages/customer/CustomOrder';
import MyOrders from './pages/customer/MyOrders';
import TrackOrder from './pages/customer/TrackOrder';
import CustomerPayments from './pages/customer/Payments';
import Profile from './pages/customer/Profile';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/customer" /> : <Register />} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="designs" element={<AdminDesigns />} />
        <Route path="revenue" element={<AdminRevenue />} />
        <Route path="payments" element={<AdminPayments />} />
      </Route>

      {/* Customer routes */}
      <Route path="/customer" element={<ProtectedRoute role="customer"><CustomerLayout /></ProtectedRoute>}>
        <Route index element={<CustomerDashboard />} />
        <Route path="designs" element={<BrowseDesigns />} />
        <Route path="order/:designId" element={<OrderFromDesign />} />
        <Route path="custom-order" element={<CustomOrder />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="track" element={<TrackOrder />} />
        <Route path="track/:orderId" element={<TrackOrder />} />
        <Route path="payments" element={<CustomerPayments />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
