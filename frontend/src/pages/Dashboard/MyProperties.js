import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { getProperties, deleteProperty } from '../../lib/api';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

const MyProperties = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await getProperties({ status: 'all' });
      // Filter properties by current user
      const userProperties = response.data.properties.filter(
        (p) => p.agent_id === user?.id
      );
      setProperties(userProperties);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      toast.error('خطا در دریافت املاک');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (propertyId) => {
    navigate(`/dashboard/edit-property/${propertyId}`);
  };

  const handleDelete = async (propertyId) => {
    if (!window.confirm('آیا از حذف این ملک مطمئن هستید؟')) {
      return;
    }

    setDeleting(propertyId);
    try {
      await deleteProperty(propertyId);
      toast.success('ملک با موفقیت حذف شد');
      // Remove from local state
      setProperties(properties.filter(p => p.id !== propertyId));
    } catch (error) {
      console.error('Failed to delete property:', error);
      toast.error('خطا در حذف ملک');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">املاک من</h1>
          <Link to="/dashboard/add-property">
            <Button className="bg-[#FF6B6B] hover:bg-[#ff5252]">
              <Plus className="w-4 h-4 ml-2" />
              افزودن ملک جدید
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : properties.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تصویر
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عنوان
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    قیمت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    وضعیت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    بازدید
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {properties.map((property) => (
                  <tr key={property.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <img
                        src={property.images?.[0] || 'https://via.placeholder.com/80x60'}
                        alt={property.title}
                        className="w-20 h-16 object-cover rounded"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{property.title}</div>
                      <div className="text-sm text-gray-500">{property.city}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-[#FF6B6B]">
                        {property.price.toLocaleString('fa-IR')} تومان
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          property.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {property.status === 'published' ? 'منتشر شده' : 'در انتظار'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {property.views}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(property.id)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="ویرایش"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(property.id)}
                          disabled={deleting === property.id}
                          className={`text-red-600 hover:text-red-900 transition-colors ${
                            deleting === property.id ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-slate-400 mb-4">
              <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">هنوز ملکی ثبت نکرده‌اید</h3>
            <p className="text-slate-600 mb-6">اولین ملک خود را اضافه کنید</p>
            <Link to="/dashboard/add-property">
              <Button className="bg-[#FF6B6B] hover:bg-[#ff5252]">
                <Plus className="w-4 h-4 ml-2" />
                افزودن ملک جدید
              </Button>
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyProperties;
