// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || '';

export const API_URL = API_BASE_URL || '';
export const getApiUrl = (path) => {
  // If API_URL is set, use it; otherwise use relative paths (for same-origin)
  if (API_URL) {
    const base = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${base}${p}`;
  }
  return path;
};

