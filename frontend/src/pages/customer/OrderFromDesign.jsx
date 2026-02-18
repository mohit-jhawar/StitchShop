import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getDesignAPI, createOrderAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import MeasurementProfilePicker from '../../components/customer/MeasurementProfilePicker';

const MEASUREMENT_FIELDS = [
  { key: 'bust', label: 'Bust (inches)' },
  { key: 'waist', label: 'Waist (inches)' },
  { key: 'hip', label: 'Hip (inches)' },
  { key: 'shoulderWidth', label: 'Shoulder Width (inches)' },
  { key: 'sleeveLength', label: 'Sleeve Length (inches)' },
  { key: 'blouseLength', label: 'Blouse Length (inches)' },
  { key: 'frontNeckDepth', label: 'Front Neck Depth (inches)' },
  { key: 'backNeckDepth', label: 'Back Neck Depth (inches)' },
];

const OrderFromDesign = () => {
  const { designId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);

  const [sareeImages, setSareeImages] = useState([]);
  const [sareeImagePreviews, setSareeImagePreviews] = useState([]);
  const [showProfilePicker, setShowProfilePicker] = useState(false);
  const [measurements, setMeasurements] = useState({
    bust: '',
    waist: '',
    hip: '',
    shoulderWidth: '',
    sleeveLength: '',
    blouseLength: '',
    frontNeckDepth: '',
    backNeckDepth: '',
  });

  useEffect(() => {
    fetchDesign();
  }, [designId]);

  const fetchDesign = async () => {
    try {
      setLoading(true);
      const res = await getDesignAPI(designId);
      setDesign(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load design');
      navigate('/customer/designs');
    } finally {
      setLoading(false);
    }
  };

  const handleSareeImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSareeImages(files);
    const previews = files.map((file) => URL.createObjectURL(file));
    setSareeImagePreviews(previews);
  };

  const handleMeasurementChange = (key, value) => {
    setMeasurements((prev) => ({ ...prev, [key]: value }));
  };

  const applyProfile = (profileMeasurements) => {
    setMeasurements(profileMeasurements);
    toast.success('Measurements loaded');
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('design', designId);
      formData.append('measurements', JSON.stringify(measurements));
      formData.append('amount', design?.price ?? 0);
      sareeImages.forEach((file) => {
        formData.append('sareeImages', file);
      });

      await createOrderAPI(formData);
      toast.success('Order placed successfully!');
      navigate('/customer/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = () => {
    if (step === 2 && sareeImages.length === 0) return false;
    if (step === 3) {
      return MEASUREMENT_FIELDS.every((f) => measurements[f.key] !== '');
    }
    return true;
  };

  if (loading) return <LoadingSpinner />;

  if (!design) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Place Order</h1>

      {/* Step indicator */}
      <div className="flex items-center justify-between mb-8">
        {['Design Preview', 'Upload Saree', 'Measurements', 'Review & Confirm'].map(
          (label, index) => {
            const stepNum = index + 1;
            const isActive = step === stepNum;
            const isCompleted = step > stepNum;
            return (
              <div key={label} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isActive
                      ? 'bg-pink-600 text-white'
                      : isCompleted
                      ? 'bg-pink-200 text-pink-800'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {isCompleted ? '\u2713' : stepNum}
                </div>
                <span className="text-xs mt-1 text-gray-600 text-center">{label}</span>
              </div>
            );
          }
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* Step 1: Design Preview */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Design Preview</h2>
            <div className="flex flex-col sm:flex-row gap-6">
              {design.image ? (
                <img
                  src={design.image}
                  alt={design.title}
                  className="w-full sm:w-64 h-64 object-cover rounded-lg"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div className="w-full sm:w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400 text-5xl">🎨</span>
                </div>
              )}
              <div>
                <h3 className="text-xl font-bold text-gray-900">{design.title}</h3>
                <p className="text-pink-600 font-bold text-xl mt-1">
                  {'\u20B9'}{design.price?.toLocaleString() ?? '0'}
                </p>
                {design.description && (
                  <p className="text-gray-600 mt-2">{design.description}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Upload Saree Images */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Upload Saree Images</h2>
            <p className="text-gray-500 text-sm">
              Upload photos of your saree material. You can select multiple images.
            </p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleSareeImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
            />
            {sareeImagePreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {sareeImagePreviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Saree ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Measurements */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Measurements</h2>
              <button
                type="button"
                onClick={() => setShowProfilePicker(true)}
                className="text-sm text-pink-600 hover:text-pink-700 font-semibold"
              >
                Use Saved Profile
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MEASUREMENT_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={measurements[field.key]}
                    onChange={(e) => handleMeasurementChange(field.key, e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Review & Confirm */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Review & Confirm</h2>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Design</h3>
              <p className="text-gray-700">{design.title}</p>
              <p className="text-pink-600 font-bold">{'\u20B9'}{design.price?.toLocaleString() ?? '0'}</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Saree Images</h3>
              <p className="text-gray-700">{sareeImages.length} image(s) uploaded</p>
              {sareeImagePreviews.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {sareeImagePreviews.map((preview, index) => (
                    <img
                      key={index}
                      src={preview}
                      alt={`Saree ${index + 1}`}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Measurements</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {MEASUREMENT_FIELDS.map((field) => (
                  <div key={field.key} className="flex justify-between">
                    <span className="text-gray-500">{field.label}:</span>
                    <span className="text-gray-900 font-medium">{measurements[field.key]}"</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Placing Order...' : 'Confirm Order'}
            </button>
          )}
        </div>
      </div>
      {showProfilePicker && (
        <MeasurementProfilePicker
          savedMeasurements={user?.savedMeasurements}
          measurementProfiles={user?.measurementProfiles || []}
          onSelect={applyProfile}
          onClose={() => setShowProfilePicker(false)}
        />
      )}
    </div>
  );
};

export default OrderFromDesign;
