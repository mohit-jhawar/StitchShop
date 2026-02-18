export const getImageUrl = (path) => {
    if (!path) return null;

    // If it's already a full URL or data URI, return as is
    if (path.startsWith('http') || path.startsWith('data:')) {
        return path;
    }

    // Get the base backend URL
    // In production, VITE_API_URL should be set (e.g., https://backend.onrender.com/api)
    // We need to remove the '/api' suffix if it exists to get the root
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.endsWith('/api')
        ? apiUrl.slice(0, -4) // remove last 4 chars (/api)
        : apiUrl;

    // Cleanup path (remove leading slash if present, replace backslashes)
    const cleanPath = path.replace(/\\/g, '/').replace(/^\//, '');

    return `${baseUrl}/${cleanPath}`;
};
