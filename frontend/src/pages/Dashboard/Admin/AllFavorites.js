import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getAllFavoritesAdmin, deleteFavoriteAdmin } from '../../../lib/api';
import { Heart, Trash2, User, Home as HomeIcon, ExternalLink } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const AllFavorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await getAllFavoritesAdmin();
      setFavorites(response.data.favorites);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
      toast.error('خطا در دریافت علاقه‌مندی‌ها');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (favoriteId) => {
    if (!window.confirm('آیا از حذف این علاقه‌مندی مطمئن هستید؟')) {
      return;
    }

    try {
      await deleteFavoriteAdmin(favoriteId);
      toast.success('علاقه‌مندی حذف شد');
      fetchFavorites();
    } catch (error) {
      console.error('Failed to delete favorite:', error);
      toast.error('خطا در حذف علاقه‌مندی');
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">مدیریت علاقه‌مندی‌ها</h1>
          <p className="text-gray-600 mt-2">
            مشاهده و مدیریت املاک مورد علاقه همه کاربران
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : favorites.length > 0 ? (
          <div>
            <div className="mb-4 text-sm text-gray-600">
              مجموع: {total} علاقه‌مندی
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((favorite) => (
                <div key={favorite.id} className="bg-white rounded-lg shadow-md p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#FF6B6B] fill-current" />
                      <span className="text-sm font-semibold">علاقه‌مندی</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(favorite.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700">
                      <User className="w-4 h-4" />
                      <span className="font-medium">{favorite.user_info.username}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-700">
                      <HomeIcon className="w-4 h-4" />
                      <span>{favorite.property_info.title}</span>
                    </div>

                    <div className="text-xs text-gray-500 pt-2">
                      {new Date(favorite.created_at).toLocaleDateString('fa-IR')}
                    </div>
                  </div>

                  {favorite.property_info.slug && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-3"
                      onClick={() => navigate(`/properties/${favorite.property_info.slug}`)}
                    >
                      <ExternalLink className="w-4 h-4 ml-1" />
                      مشاهده ملک
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Heart className="w-24 h-24 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">هیچ علاقه‌مندی یافت نشد</h3>
            <p className="text-gray-600">کاربران هنوز ملکی را به علاقه‌مندی‌های خود اضافه نکرده‌اند</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllFavorites;
