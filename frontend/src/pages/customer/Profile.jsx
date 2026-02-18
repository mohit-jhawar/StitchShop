import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMeAPI, updateProfileAPI, saveMeasurementProfileAPI, deleteMeasurementProfileAPI } from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineUser, HiOutlineClipboardList, HiOutlineSave, HiOutlinePlus, HiOutlineTrash, HiOutlineLockClosed, HiOutlineExclamation } from 'react-icons/hi';

const MEASUREMENT_FIELDS = [
  { key: 'bust', label: 'Bust' },
  { key: 'waist', label: 'Waist' },
  { key: 'hip', label: 'Hip' },
  { key: 'shoulderWidth', label: 'Shoulder' },
  { key: 'sleeveLength', label: 'Sleeve' },
  { key: 'blouseLength', label: 'Length' },
  { key: 'frontNeckDepth', label: 'F. Neck' },
  { key: 'backNeckDepth', label: 'B. Neck' },
];

const EMPTY_MEASUREMENTS = {
  bust: '', waist: '', hip: '', shoulderWidth: '',
  sleeveLength: '', blouseLength: '', frontNeckDepth: '', backNeckDepth: '',
};

const Profile = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [measurements, setMeasurements] = useState({ ...EMPTY_MEASUREMENTS });

  // Measurement profiles state
  const [profiles, setProfiles] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileMeasurements, setNewProfileMeasurements] = useState({ ...EMPTY_MEASUREMENTS });
  const [savingProfile, setSavingProfile] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, title: '', message: '', confirmLabel: 'Delete', onConfirm: () => { } });
  const openConfirm = (opts) => setConfirm({ open: true, confirmLabel: 'Delete', ...opts });
  const closeConfirm = () => setConfirm((c) => ({ ...c, open: false }));

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await getMeAPI();
      const userData = res.data;
      setName(userData.name || '');
      setEmail(userData.email || '');
      setPhone(userData.phone || '');
      if (userData.savedMeasurements) {
        setMeasurements({
          bust: userData.savedMeasurements.bust || '',
          waist: userData.savedMeasurements.waist || '',
          hip: userData.savedMeasurements.hip || '',
          shoulderWidth: userData.savedMeasurements.shoulderWidth || '',
          sleeveLength: userData.savedMeasurements.sleeveLength || '',
          blouseLength: userData.savedMeasurements.blouseLength || '',
          frontNeckDepth: userData.savedMeasurements.frontNeckDepth || '',
          backNeckDepth: userData.savedMeasurements.backNeckDepth || '',
        });
      }
      setProfiles(userData.measurementProfiles || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await updateProfileAPI({ name, phone });
      setUser(res.data);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!newProfileName.trim()) {
      toast.error('Profile name is required');
      return;
    }
    try {
      setSavingProfile(true);
      const res = await saveMeasurementProfileAPI({ name: newProfileName, ...newProfileMeasurements });
      setProfiles(res.data);
      setNewProfileName('');
      setNewProfileMeasurements({ ...EMPTY_MEASUREMENTS });
      setShowAddForm(false);
      toast.success('Profile saved!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteProfile = (profileId, profileName) => {
    openConfirm({
      title: 'Delete Profile',
      message: `Delete the "${profileName}" measurement profile?`,
      onConfirm: async () => {
        try {
          setDeletingId(profileId);
          const res = await deleteMeasurementProfileAPI(profileId);
          setProfiles(res.data);
          toast.success('Profile deleted');
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete profile');
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      <ConfirmDialog {...confirm} onClose={closeConfirm} />

      {/* Header */}
      <div className="flex items-center gap-4 px-1">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white text-2xl font-bold shadow-md border-2 border-white">
          {name.charAt(0).toUpperCase() || '?'}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{name}</h1>
          <p className="text-gray-500 text-sm">{email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Personal Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <HiOutlineUser className="text-pink-600" /> Personal Info
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-pink-400 bg-gray-50 focus:bg-white transition-all"
                required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-pink-400 bg-gray-50 focus:bg-white transition-all"
                placeholder="+91 98765 43210" />
            </div>
          </div>
        </div>

        {/* Measurements — read-only, set by admin */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <HiOutlineClipboardList className="text-pink-600" /> Measurements
            </h2>
            <span className="flex items-center gap-1 text-xs text-gray-400 px-2 py-1 bg-gray-50 rounded-lg">
              <HiOutlineLockClosed className="w-3 h-3" /> Set by admin
            </span>
          </div>

          {MEASUREMENT_FIELDS.every((f) => !measurements[f.key]) ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
              <HiOutlineExclamation className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700 leading-relaxed">
                No measurements on file yet. Please visit the shop and have the admin update your measurements.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {MEASUREMENT_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">{field.label}</label>
                  <div className="w-full border border-gray-100 rounded-xl px-3 py-2.5 text-lg font-semibold text-center bg-gray-50 text-gray-800 select-none">
                    {measurements[field.key] ? `${measurements[field.key]}"` : '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Save Button */}
        <div className="fixed bottom-16 left-0 right-0 p-4 bg-white border-t border-gray-100 lg:static lg:bg-transparent lg:border-0 lg:p-0 z-40">
          <div className="max-w-2xl mx-auto">
            <button type="submit" disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-xl font-bold text-base disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl active:scale-[0.98] transition-all">
              {saving ? <LoadingSpinner size="sm" color="border-white" /> : <HiOutlineSave className="w-5 h-5" />}
              {saving ? 'Saving...' : 'Save Personal Info'}
            </button>
          </div>
        </div>
      </form>

      {/* Measurement Profiles */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <HiOutlineClipboardList className="text-pink-600" /> Measurement Profiles
          </h2>
          {!showAddForm && (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1 text-sm font-semibold text-pink-600 hover:text-pink-700 transition-colors"
            >
              <HiOutlinePlus className="w-4 h-4" /> Add Profile
            </button>
          )}
        </div>

        {/* Existing profiles */}
        {profiles.length === 0 && !showAddForm && (
          <p className="text-sm text-gray-400 text-center py-4">
            No profiles saved yet. Add one to speed up checkout!
          </p>
        )}

        <div className="space-y-3">
          {profiles.map((profile) => (
            <div key={profile._id} className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-100 bg-gray-50 group">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900">{profile.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">
                  {MEASUREMENT_FIELDS.filter((f) => profile[f.key]).map((f) => `${f.label}: ${profile[f.key]}"`).join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteProfile(profile._id, profile.name)}
                disabled={deletingId === profile._id}
                className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                title="Delete profile"
              >
                {deletingId === profile._id ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <HiOutlineTrash className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Add new profile form */}
        {showAddForm && (
          <div className="mt-4 border border-pink-100 rounded-2xl p-4 bg-pink-50/40 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                Profile Name
              </label>
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder='e.g. "My Saree Blouse", "My Kurti"'
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white transition-all"
                autoFocus
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Measurements <span className="text-gray-400 font-normal normal-case">(inches)</span>
                </label>
                {!MEASUREMENT_FIELDS.every((f) => !measurements[f.key]) && (
                  <button
                    type="button"
                    onClick={() => setNewProfileMeasurements(measurements)}
                    className="text-xs text-pink-600 hover:text-pink-700 font-medium"
                  >
                    Copy from default
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {MEASUREMENT_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs text-gray-500 mb-1">{field.label}</label>
                    <input
                      type="number"
                      step="0.5"
                      value={newProfileMeasurements[field.key]}
                      onChange={(e) => setNewProfileMeasurements((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold text-center focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white transition-all"
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => { setShowAddForm(false); setNewProfileName(''); setNewProfileMeasurements({ ...EMPTY_MEASUREMENTS }); }}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="flex-1 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl text-sm font-bold disabled:opacity-70 shadow-sm hover:shadow-md transition-all"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
