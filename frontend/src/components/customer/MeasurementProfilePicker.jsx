const FIELDS = [
  { key: 'bust', label: 'Bust' },
  { key: 'waist', label: 'Waist' },
  { key: 'hip', label: 'Hip' },
  { key: 'shoulderWidth', label: 'Shoulder' },
  { key: 'sleeveLength', label: 'Sleeve' },
  { key: 'blouseLength', label: 'Length' },
  { key: 'frontNeckDepth', label: 'F.Neck' },
  { key: 'backNeckDepth', label: 'B.Neck' },
];

const MeasurementProfilePicker = ({ savedMeasurements, measurementProfiles = [], onSelect, onClose }) => {
  const applyProfile = (profile) => {
    const result = {};
    FIELDS.forEach(({ key }) => { result[key] = profile[key] != null ? profile[key] : ''; });
    onSelect(result);
    onClose();
  };

  const hasDefault = savedMeasurements && FIELDS.some(({ key }) => savedMeasurements[key]);
  const allProfiles = [
    ...(hasDefault ? [{ _id: '__default__', name: 'Default Measurements', ...savedMeasurements }] : []),
    ...measurementProfiles,
  ];

  const summaryLine = (p) =>
    FIELDS.filter(({ key }) => p[key]).map(({ key, label }) => `${label}: ${p[key]}"`).join(' · ');

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Select a Profile</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-4">
          {allProfiles.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">No saved profiles yet.</p>
              <p className="text-pink-600 text-sm mt-1">
                Add profiles in your <span className="font-semibold">Profile</span> page.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {allProfiles.map((profile) => (
                <button
                  key={profile._id}
                  onClick={() => applyProfile(profile)}
                  className="w-full text-left p-3.5 rounded-xl border border-gray-200 hover:border-pink-400 hover:bg-pink-50 transition-all group"
                >
                  <div className="font-semibold text-sm text-gray-900 group-hover:text-pink-700">
                    {profile.name}
                    {profile._id === '__default__' && (
                      <span className="ml-2 text-xs font-normal text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">default</span>
                    )}
                  </div>
                  {summaryLine(profile) && (
                    <div className="text-xs text-gray-400 mt-1 truncate">{summaryLine(profile)}</div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeasurementProfilePicker;
