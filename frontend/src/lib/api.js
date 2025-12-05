import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
});

// Add token to requests dynamically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Properties
export const getProperties = (params) => api.get('/properties', { params });
export const getProperty = (id) => api.get(`/properties/${id}`);
export const createProperty = (data) => api.post('/properties', data);
export const updateProperty = (id, data) => api.put(`/properties/${id}`, data);
export const deleteProperty = (id) => api.delete(`/properties/${id}`);

// Agencies
export const getAgencies = (params) => api.get('/agencies', { params });
export const getAgency = (id) => api.get(`/agencies/${id}`);

// Agents
export const getAgents = (params) => api.get('/agents', { params });

// Leads
export const createLead = (data) => api.post('/leads', data);
export const getLeads = (params) => api.get('/leads', { params });

// Messages
export const getMessages = (params) => api.get('/messages', { params });
export const createMessage = (data) => api.post('/messages', data);
export const markMessageRead = (id) => api.put(`/messages/${id}/read`);

// Favorites
export const getFavorites = (params) => api.get('/favorites', { params });
export const addFavorite = (propertyId) => api.post('/favorites', null, { params: { property_id: propertyId } });
export const removeFavorite = (propertyId) => api.delete(`/favorites/${propertyId}`);

// Saved Searches
export const getSavedSearches = () => api.get('/saved-searches');
export const createSavedSearch = (data) => api.post('/saved-searches', data);
export const deleteSavedSearch = (searchId) => api.delete(`/saved-searches/${searchId}`);

// Reviews
export const getReviews = (params) => api.get('/reviews', { params });
export const createReview = (data) => api.post('/reviews', data);

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats');

// Categories
export const getCategoryStats = () => api.get('/categories/stats');


// Admin - Search Fields Management
export const getSearchFields = () => api.get('/admin/search-fields');
export const createSearchField = (data) => api.post('/admin/search-fields', data);
export const updateSearchField = (id, data) => api.put(`/admin/search-fields/${id}`, data);
export const deleteSearchField = (id) => api.delete(`/admin/search-fields/${id}`);
export const reorderSearchFields = (fieldIds) => api.post('/admin/search-fields/reorder', fieldIds);

// Admin - Saved Searches Management
export const getAllSavedSearches = (params) => api.get('/admin/saved-searches', { params });
export const updateSavedSearchAdmin = (id, data) => api.put(`/admin/saved-searches/${id}`, data);
export const deleteSavedSearchAdmin = (id) => api.delete(`/admin/saved-searches/${id}`);

// Admin - SMS Settings Management
export const getSMSSettings = () => api.get('/admin/sms-settings');
export const updateSMSSettings = (data) => api.post('/admin/sms-settings', data);
export const testSMSSettings = () => api.post('/admin/sms-settings/test');

// Admin - Email Settings Management
export const getEmailSettings = () => api.get('/admin/email-settings');
export const updateEmailSettings = (data) => api.post('/admin/email-settings', data);
export const testEmailSettings = () => api.post('/admin/email-settings/test');

// Admin - Properties Management
export const getAllPropertiesAdmin = (params) => api.get('/admin/properties', { params });
export const updatePropertyAdmin = (id, data) => api.put(`/admin/properties/${id}`, data);
export const updatePropertyStatus = (id, status) => api.patch(`/admin/properties/${id}/status`, null, { params: { status } });
export const deletePropertyAdmin = (id) => api.delete(`/admin/properties/${id}`);

// Admin - Favorites Management
export const getAllFavoritesAdmin = (params) => api.get('/admin/favorites', { params });
export const deleteFavoriteAdmin = (id) => api.delete(`/admin/favorites/${id}`);

// Admin - Reviews Management
export const getAllReviewsAdmin = (params) => api.get('/admin/reviews', { params });
export const updateReviewStatus = (id, status) => api.patch(`/admin/reviews/${id}/status`, null, { params: { status } });
export const deleteReviewAdmin = (id) => api.delete(`/admin/reviews/${id}`);

// Admin - Users Management
export const getAllUsersAdmin = (params) => api.get('/admin/users', { params });
export const createUserAdmin = (data) => api.post('/admin/users', data);
export const updateUserAdmin = (id, data) => api.put(`/admin/users/${id}`, data);
export const toggleUserStatus = (id, isActive) => api.patch(`/admin/users/${id}/status`, null, { params: { is_active: isActive } });
export const deleteUserAdmin = (id) => api.delete(`/admin/users/${id}`);
export const resetUserPassword = (id, newPassword) => api.post(`/admin/users/${id}/reset-password`, null, { params: { new_password: newPassword } });

// Property Image Upload
export const uploadPropertyImages = (formData) => api.post('/properties/upload-images', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const upload360Images = (formData) => api.post('/properties/upload-360-images', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const deletePropertyImage = (imageUrl) => api.delete('/properties/delete-image', { params: { image_url: imageUrl } });

// Public - Get active search fields for rendering
export const getActiveSearchFields = async () => {
  const response = await api.get('/search-fields');
  return response.data;
};

