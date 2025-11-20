import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getAllPropertiesAdmin, updatePropertyStatus, deletePropertyAdmin } from '../../../lib/api';
import { Home, Trash2, Edit, Eye, CheckCircle, XCircle, Clock, DollarSign, User } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const AllProperties = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    status: '',
    property_type: '',
    listing_type: '',
    search: ''
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.property_type) params.property_type = filters.property_type;
      if (filters.listing_type) params.listing_type = filters.listing_type;
      if (filters.search) params.search = filters.search;

      const response = await getAllPropertiesAdmin(params);
      setProperties(response.data.properties);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      toast.error('خطا در دریافت املاک');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (propertyId, newStatus) => {
    try {
      await updatePropertyStatus(propertyId, newStatus);
      toast.success('وضعیت ملک به‌روزرسانی شد');
      fetchProperties();
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('خطا در به‌روزرسانی وضعیت');
    }
  };

  const handleDelete = async (propertyId) => {
    if (!window.confirm('آیا از حذف این ملک مطمئن هستید؟ این عملیات غیرقابل بازگشت است.')) {
      return;
    }

    try {
      await deletePropertyAdmin(propertyId);
      toast.success('ملک با موفقیت حذف شد');
      fetchProperties();
    } catch (error) {
      console.error('Failed to delete property:', error);
      toast.error('خطا در حذف ملک');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'در انتظار تایید', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      published: { label: 'منتشر شده', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      sold: { label: 'فروخته شده', color: 'bg-blue-100 text-blue-800', icon: DollarSign },
      rented: { label: 'اجاره داده شده', color: 'bg-purple-100 text-purple-800', icon: Home }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  const applyFilters = () => {
    fetchProperties();
  };

  const resetFilters = () => {
    setFilters({
      status: '',
      property_type: '',
      listing_type: '',
      search: ''
    });
    setTimeout(() => fetchProperties(), 100);
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">مدیریت املاک</h1>
          <p className="text-gray-600 mt-2">
            مشاهده، ویرایش و مدیریت تمام املاک ثبت شده در سیستم
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <Input
                placeholder="جستجو (عنوان، آدرس، شهر)..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            {/* Status Filter */}
            <div>
              <Select value={filters.status} onValueChange={(val) => setFilters({ ...filters, status: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="pending">در انتظار تایید</SelectItem>
                  <SelectItem value="published">منتشر شده</SelectItem>
                  <SelectItem value="sold">فروخته شده</SelectItem>
                  <SelectItem value="rented">اجاره داده شده</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Property Type */}
            <div>
              <Select value={filters.property_type} onValueChange={(val) => setFilters({ ...filters, property_type: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="نوع ملک" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="apartment">آپارتمان</SelectItem>
                  <SelectItem value="villa">ویلا</SelectItem>
                  <SelectItem value="house">خانه</SelectItem>
                  <SelectItem value="office">دفتر</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Listing Type */}
            <div>
              <Select value={filters.listing_type} onValueChange={(val) => setFilters({ ...filters, listing_type: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="نوع آگهی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="sale">فروش</SelectItem>
                  <SelectItem value="rent">اجاره</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <Button onClick={applyFilters} className="bg-[#FF6B6B] hover:bg-[#ff5252]">
              اعمال فیلتر
            </Button>
            <Button onClick={resetFilters} variant="outline">
              پاک کردن
            </Button>
          </div>
        </div>

        {/* Properties List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : properties.length > 0 ? (
          <div>
            <div className="mb-4 text-sm text-gray-600">
              مجموع: {total} ملک
            </div>
            <div className="space-y-4">
              {properties.map((property) => (
                <div key={property.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex gap-4">
                    {/* Image */}
                    <div className="flex-shrink-0">
                      {property.images && property.images.length > 0 ? (
                        <img
                          src={property.images[0].startsWith('http') ? property.images[0] : `${process.env.REACT_APP_BACKEND_URL}${property.images[0]}`}
                          alt={property.title}
                          className="w-32 h-32 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Home className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold mb-1">{property.title}</h3>
                          <p className="text-sm text-gray-600">{property.address}, {property.city}</p>
                        </div>
                        {getStatusBadge(property.status)}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {property.agent_info?.full_name || property.agent_info?.username}
                        </span>
                        <span>|</span>
                        <span>{property.property_type === 'apartment' ? 'آپارتمان' : property.property_type}</span>
                        <span>|</span>
                        <span>{property.listing_type === 'sale' ? 'فروش' : 'اجاره'}</span>
                        <span>|</span>
                        <span className="font-semibold">{property.price?.toLocaleString('fa-IR')} تومان</span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-4">
                        <span className="bg-gray-100 px-2 py-1 rounded">🛏️ {property.bedrooms} خوابه</span>
                        <span className="bg-gray-100 px-2 py-1 rounded">🚿 {property.bathrooms} حمام</span>
                        <span className="bg-gray-100 px-2 py-1 rounded">📐 {property.area} متر</span>
                        <span className="bg-gray-100 px-2 py-1 rounded">👁️ {property.views} بازدید</span>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        {/* Status Change */}
                        <Select
                          value={property.status}
                          onValueChange={(val) => handleStatusChange(property.id, val)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">در انتظار تایید</SelectItem>
                            <SelectItem value="published">منتشر شده</SelectItem>
                            <SelectItem value="sold">فروخته شده</SelectItem>
                            <SelectItem value="rented">اجاره داده شده</SelectItem>
                          </SelectContent>
                        </Select>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/properties/${property.slug}`)}
                        >
                          <Eye className="w-4 h-4 ml-1" />
                          مشاهده
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(property.id)}
                        >
                          <Trash2 className="w-4 h-4 ml-1" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Home className="w-24 h-24 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">هیچ ملکی یافت نشد</h3>
            <p className="text-gray-600">فیلترها را تغییر دهید یا جستجو کنید</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllProperties;
