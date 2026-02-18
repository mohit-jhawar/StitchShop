const EmptyState = ({ icon, title, description, action }) => (
  <div className="text-center py-16">
    <div className="text-6xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
    <p className="text-gray-500 text-sm">{description}</p>
    {action && (
      <button
        onClick={action.onClick}
        className="mt-5 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 text-white text-sm font-semibold rounded-xl hover:from-pink-700 hover:to-rose-700 transition-all shadow-sm hover:shadow-md"
      >
        {action.label}
      </button>
    )}
  </div>
);

export default EmptyState;
