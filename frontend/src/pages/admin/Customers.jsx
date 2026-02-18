import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getCustomersAPI, updateCustomerAPI, deleteCustomerAPI, getCustomerOrdersAPI, createCustomerAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { HiOutlineSearch, HiOutlinePlus, HiOutlinePencilAlt, HiOutlineTrash, HiOutlineShoppingBag, HiOutlineX } from 'react-icons/hi';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [ordersModal, setOrdersModal] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', confirmLabel: 'Delete', onConfirm: () => {} });
  const openConfirm = (opts) => setConfirm({ open: true, confirmLabel: 'Delete', ...opts });
  const closeConfirm = () => setConfirm((c) => ({ ...c, open: false }));

  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    savedMeasurements: {},
  });

  const measurementFields = [
    { label: 'Bust', key: 'bust' },
    { label: 'Waist', key: 'waist' },
    { label: 'Hip', key: 'hip' },
    { label: 'Shoulder Width', key: 'shoulderWidth' },
    { label: 'Sleeve Length', key: 'sleeveLength' },
    { label: 'Blouse Length', key: 'blouseLength' },
    { label: 'Front Neck Depth', key: 'frontNeckDepth' },
    { label: 'Back Neck Depth', key: 'backNeckDepth' },
  ];

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await getCustomersAPI();
      setCustomers(res.data);
    } catch (error) {
      console.error('Fetch customers error:', error);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await createCustomerAPI(createForm);
      toast.success('Customer created successfully');
      setCreateModal(false);
      setCreateForm({ name: '', email: '', password: '', phone: '' });
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create customer');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (customer) => {
    openConfirm({
      title: 'Delete Customer',
      message: `Delete ${customer.name}? This will permanently remove their account and all associated data.`,
      onConfirm: async () => {
        try {
          await deleteCustomerAPI(customer._id);
          toast.success('Customer deleted successfully');
          fetchCustomers();
        } catch (error) {
          toast.error('Failed to delete customer');
        }
      },
    });
  };

  const openEditModal = (customer) => {
    setSelectedCustomer(customer);
    setEditForm({
      name: customer.name,
      phone: customer.phone || '',
      savedMeasurements: customer.savedMeasurements || {},
    });
    setEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateCustomerAPI(selectedCustomer._id, editForm);
      toast.success('Customer updated successfully');
      setEditModal(false);
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to update customer');
    } finally {
      setSaving(false);
    }
  };

  const handleMeasurementChange = (key, value) => {
    setEditForm((prev) => ({
      ...prev,
      savedMeasurements: {
        ...prev.savedMeasurements,
        [key]: value,
      },
    }));
  };

  const openOrdersModal = async (customer) => {
    setSelectedCustomer(customer);
    setOrdersModal(true);
    try {
      setOrdersLoading(true);
      const res = await getCustomerOrdersAPI(customer._id);
      setCustomerOrders(res.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <ConfirmDialog {...confirm} onClose={closeConfirm} />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">
            Customer Management
          </h1>
          <p className="text-gray-500 mt-2 text-lg font-light">
            Manage your customer base, measurements, and orders efficiently.
          </p>
        </div>
        <button
          onClick={() => setCreateModal(true)}
          className="group relative inline-flex items-center px-6 py-3 overflow-hidden rounded-2xl bg-indigo-600 font-medium text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:bg-indigo-700 hover:shadow-indigo-500/50 hover:-translate-y-0.5"
        >
          <span className="absolute right-0 translate-x-3 opacity-0 transition-all duration-300 group-hover:-translate-x-2 group-hover:opacity-100">
            <HiOutlinePlus className="w-5 h-5" />
          </span>
          <span className="transition-all duration-300 group-hover:pr-6 flex items-center gap-2">
            <HiOutlinePlus className="w-5 h-5" />
            Add Customer
          </span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-lg w-full group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <HiOutlineSearch className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search customers by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-11 pr-4 py-4 border-none rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 focus:ring-2 focus:ring-indigo-500 transition-shadow text-gray-700 placeholder-gray-400 text-base"
        />
        <div className="absolute inset-0 rounded-2xl pointer-events-none shadow-lg shadow-gray-100/50"></div>
      </div>

      {/* Customers Table */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-white/20 overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-indigo-50 p-6 rounded-full mb-4">
              <HiOutlineUsers className="w-12 h-12 text-indigo-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">No customers found</h3>
            <p className="text-gray-500 mt-2 max-w-sm">
              We couldn't find any customers matching your search. Try adding a new one.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-8 py-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-8 py-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact Info</th>
                  <th className="px-8 py-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined Date</th>
                  <th className="px-8 py-5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 bg-white/40">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="group hover:bg-white hover:shadow-md transition-all duration-200"
                  >
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-12 w-12 flex-shrink-0">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-500/20">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {customer.name}
                          </div>
                          <div className="text-xs text-gray-400 font-mono mt-0.5">ID: {customer._id.slice(-6).toUpperCase()}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="text-sm text-gray-700 font-medium">{customer.email}</div>
                      <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        {customer.phone ? (
                          <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{customer.phone}</span>
                        ) : (
                          <span className="text-gray-400 italic">No phone</span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-50 text-green-700 border border-green-100">
                        {new Date(customer.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(customer)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Details"
                        >
                          <HiOutlinePencilAlt className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => openOrdersModal(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Orders"
                        >
                          <HiOutlineShoppingBag className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Customer"
                        >
                          <HiOutlineTrash className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reusable Modal Component (Inline for simplicity, can be extracted) */}
      <Transition appear show={createModal || editModal || ordersModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => {
          setCreateModal(false);
          setEditModal(false);
          setOrdersModal(false);
        }}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className={`w-full ${ordersModal ? 'max-w-4xl' : 'max-w-lg'} transform overflow-hidden rounded-2xl bg-white p-0 text-left align-middle shadow-xl transition-all`}>
                  {/* Modal Header */}
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 flex justify-between items-center">
                    <Dialog.Title as="h3" className="text-xl font-bold leading-6 text-white">
                      {createModal && 'Add New Customer'}
                      {editModal && 'Edit Customer Details'}
                      {ordersModal && `Orders: ${selectedCustomer?.name}`}
                    </Dialog.Title>
                    <button
                      onClick={() => {
                        setCreateModal(false);
                        setEditModal(false);
                        setOrdersModal(false);
                      }}
                      className="text-white/70 hover:text-white transition-colors"
                    >
                      <HiOutlineX className="w-6 h-6" />
                    </button>
                  </div>

                  {/* Modal Content */}
                  <div className="p-8">
                    {/* Create Form */}
                    {createModal && (
                      <form onSubmit={handleCreateSubmit} className="space-y-6">
                        <div className="space-y-5">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                            <input
                              type="text"
                              value={createForm.name}
                              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                              className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50 focus:bg-white transition-all"
                              placeholder="e.g. Jane Doe"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                            <input
                              type="email"
                              value={createForm.email}
                              onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                              className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50 focus:bg-white transition-all"
                              required
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-5">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                              <input
                                type="password"
                                value={createForm.password}
                                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50 focus:bg-white transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                              <input
                                type="text"
                                value={createForm.phone}
                                onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                                className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50 focus:bg-white transition-all"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-4">
                          <button
                            type="button"
                            onClick={() => setCreateModal(false)}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            {saving ? 'Creating...' : 'Create Customer'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Edit Form */}
                    {editModal && (
                      <form onSubmit={handleEditSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                            <input
                              type="text"
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                            <input
                              type="text"
                              value={editForm.phone}
                              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                              className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 bg-gray-50"
                            />
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                            <HiOutlineScissor className="w-4 h-4" /> Measurements (inches)
                          </h4>
                          <div className="grid grid-cols-3 gap-4">
                            {measurementFields.map((field) => (
                              <div key={field.key}>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">{field.label}</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editForm.savedMeasurements?.[field.key] || ''}
                                  onChange={(e) => handleMeasurementChange(field.key, e.target.value)}
                                  className="w-full rounded-lg border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3 text-center font-medium"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditModal(false)}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Orders List */}
                    {ordersModal && (
                      <div className="min-h-[300px]">
                        {ordersLoading ? (
                          <div className="flex justify-center items-center h-64">
                            <LoadingSpinner />
                          </div>
                        ) : customerOrders.length === 0 ? (
                          <div className="flex flex-col items-center justify-center text-center py-16">
                            <div className="bg-gray-50 p-4 rounded-full mb-3">
                              <HiOutlineShoppingBag className="h-8 w-8 text-gray-400" />
                            </div>
                            <p className="text-gray-900 font-semibold text-lg">No orders found</p>
                            <p className="text-gray-500 text-sm mt-1">This customer hasn't placed any orders yet.</p>
                          </div>
                        ) : (
                          <div className="overflow-hidden rounded-xl border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Design</th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {customerOrders.map((order) => (
                                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.design?.title || 'Custom Design'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">₹{order.amount?.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full 
                                        ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                          order.status === 'Ready' ? 'bg-blue-100 text-blue-700' :
                                            order.status === 'Stitching' ? 'bg-purple-100 text-purple-700' :
                                              'bg-amber-100 text-amber-700'}`}>
                                        {order.status}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

// Helper Icon for measurements
const HiOutlineScissor = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
  </svg>
);

// Simple SVG for empty state to avoid another import
const HiOutlineUsers = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

export default Customers;
