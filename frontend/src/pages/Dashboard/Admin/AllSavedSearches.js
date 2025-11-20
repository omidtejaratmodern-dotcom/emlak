import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getAllSavedSearches, updateSavedSearchAdmin, deleteSavedSearchAdmin } from '../../../lib/api';
import { Search, Trash2, Edit, X, Save, User } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

const AllSavedSearches = () => {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSearch, setEditingSearch] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', notify: true });

  useEffect(() => {
    fetchSearches();
  }, []);

  const fetchSearches = async () => {
    try {
      const response = await getAllSavedSearches();
      setSearches(response.data.searches);
    } catch (error) {
      console.error('Failed to fetch searches:', error);
      toast.error('خطا در دریافت جستجوها');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (search) => {
    setEditingSearch(search.id);
    setEditForm({
      name: search.name,
      notify: search.notify,
      filters: search.filters
    });
  };

  const handleCancelEdit = () => {
    setEditingSearch(null);
    setEditForm({ name: '', notify: true });
  };

  const handleSaveEdit = async (searchId) => {
    if (!editForm.name.trim()) {
      toast.error('نام جستجو نمی‌تواند خالی باشد');
      return;
    }

    try {
      await updateSavedSearchAdmin(searchId, editForm);
      toast.success('جستجو با موفقیت ویرایش شد');
      setEditingSearch(null);
      fetchSearches();
    } catch (error) {
      console.error('Failed to update search:', error);
      toast.error('خطا در ویرایش جستجو');
    }
  };

  const handleDelete = async (searchId) => {
    if (!window.confirm('آیا از حذف این جستجو مطمئن هستید؟')) {
      return;
    }

    try {
      await deleteSavedSearchAdmin(searchId);
      toast.success('جستجو با موفقیت حذف شد');
      fetchSearches();
    } catch (error) {
      console.error('Failed to delete search:', error);
      toast.error('خطا در حذف جستجو');
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">مدیریت جستجوهای ذخیره شده کاربران</h1>
          <p className="text-gray-600 mt-2">
            مشاهده، ویرایش و حذف جستجوهای ذخیره شده همه کاربران
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : searches.length > 0 ? (
          <div className="space-y-4">
            {searches.map((search) => (
              <div key={search.id} className="bg-white rounded-lg shadow-md p-6">
                {editingSearch === search.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">نام جستجو</label>
                      <Input
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="نام جستجو"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`notify-${search.id}`}
                        checked={editForm.notify}
                        onChange={(e) => setEditForm({ ...editForm, notify: e.target.checked })}
                        className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                      />
                      <label htmlFor={`notify-${search.id}`} className="text-sm font-medium">
                        اعلان فعال
                      </label>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={() => handleSaveEdit(search.id)}
                        className="bg-[#FF6B6B] hover:bg-[#ff5252]"
                        size="sm"
                      >
                        <Save className="w-4 h-4 ml-1" />
                        ذخیره
                      </Button>
                      <Button
                        onClick={handleCancelEdit}
                        variant="outline"
                        size="sm"
                      >
                        <X className="w-4 h-4 ml-1" />
                        انصراف
                      </Button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{search.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                          <User className="w-4 h-4" />
                          <span className="font-medium">{search.user_info.username}</span>
                          {search.user_info.email && (
                            <span className="text-gray-500">({search.user_info.email})</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(search)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(search.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-4 mb-3">
                      <h4 className="font-medium text-sm mb-2">فیلترهای جستجو:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                        {Object.entries(search.filters).map(([key, value]) => (
                          <div key={key} className="text-gray-700">
                            <span className="font-medium">{key}:</span> {value}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className={`px-2 py-1 rounded text-xs ${
                        search.notify ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {search.notify ? '🔔 اعلان فعال' : '🔕 اعلان غیرفعال'}
                      </span>
                      <span>
                        تاریخ: {new Date(search.created_at).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-slate-400 mb-4">
              <Search className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2">جستجوی ذخیره شده‌ای وجود ندارد</h3>
            <p className="text-slate-600">هیچ کاربری جستجویی ذخیره نکرده است</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllSavedSearches;
