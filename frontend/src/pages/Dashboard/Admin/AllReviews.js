import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getAllReviewsAdmin, updateReviewStatus, deleteReviewAdmin } from '../../../lib/api';
import { Star, Trash2, User, Home as HomeIcon, ExternalLink, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const AllReviews = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchReviews();
  }, [statusFilter]);

  const fetchReviews = async () => {
    try {
      const params = {};
      if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
      
      const response = await getAllReviewsAdmin(params);
      setReviews(response.data.reviews);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      toast.error('خطا در دریافت نقدها');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reviewId, newStatus) => {
    try {
      await updateReviewStatus(reviewId, newStatus);
      toast.success('وضعیت نقد به‌روزرسانی شد');
      fetchReviews();
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('خطا در به‌روزرسانی وضعیت');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('آیا از حذف این نقد مطمئن هستید؟')) {
      return;
    }

    try {
      await deleteReviewAdmin(reviewId);
      toast.success('نقد حذف شد');
      fetchReviews();
    } catch (error) {
      console.error('Failed to delete review:', error);
      toast.error('خطا در حذف نقد');
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { label: 'در انتظار', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      approved: { label: 'تایید شده', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      rejected: { label: 'رد شده', color: 'bg-red-100 text-red-800', icon: XCircle }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">مدیریت نقد و بررسی‌ها</h1>
          <p className="text-gray-600 mt-2">
            مشاهده، تایید و مدیریت نقدهای همه کاربران
          </p>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="فیلتر وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="pending">در انتظار</SelectItem>
                <SelectItem value="approved">تایید شده</SelectItem>
                <SelectItem value="rejected">رد شده</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : reviews.length > 0 ? (
          <div>
            <div className="mb-4 text-sm text-gray-600">
              مجموع: {total} نقد
            </div>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-600" />
                          <span className="font-semibold">{review.user_info.username}</span>
                        </div>
                        {getStatusBadge(review.status)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <HomeIcon className="w-4 h-4" />
                        <span>{review.property_info.title}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm text-gray-600 mr-2">
                          {review.rating} از 5
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{review.comment}</p>

                  <div className="flex flex-wrap gap-2 items-center">
                    <Select
                      value={review.status}
                      onValueChange={(val) => handleStatusChange(review.id, val)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">در انتظار</SelectItem>
                        <SelectItem value="approved">تایید</SelectItem>
                        <SelectItem value="rejected">رد</SelectItem>
                      </SelectContent>
                    </Select>

                    {review.property_info.slug && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/properties/${review.property_info.slug}`)}
                      >
                        <ExternalLink className="w-4 h-4 ml-1" />
                        مشاهده ملک
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(review.id)}
                    >
                      <Trash2 className="w-4 h-4 ml-1" />
                      حذف
                    </Button>

                    <span className="text-xs text-gray-500 mr-auto">
                      {new Date(review.created_at).toLocaleDateString('fa-IR')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Star className="w-24 h-24 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">هیچ نقدی یافت نشد</h3>
            <p className="text-gray-600">کاربران هنوز نقدی ثبت نکرده‌اند</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllReviews;
