export const resolveMediaUrl = (url) => {
  if (!url) return '';

  // If already full URL
  if (url.startsWith('http')) return url;

  // Otherwise attach backend URL
  return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${url}`;
};