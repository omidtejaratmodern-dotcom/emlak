import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { getSavedSearches, deleteSavedSearch } from '../../lib/api';
import { Search, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const SavedSearches = () => {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSearches();
  }, []);

  const fetchSearches = async () => {
    try {
      const response = await getSavedSearches();
      setSearches(response.data);
    } catch (error) {
      console.error('Failed to fetch saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">جستجوی ذخیره شده من</h1>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : searches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {searches.map((search) => (
              <div key={search.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-lg">{search.name}</h3>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="text-sm text-slate-600 space-y-1">
                  {Object.entries(search.filters).map(([key, value]) => (
                    <div key={key}>
                      <span className="font-medium">{key}:</span> {value}
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <span className={`text-xs px-2 py-1 rounded ${
                    search.notify ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {search.notify ? 'اعلان فعال' : 'اعلان غیرفعال'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-slate-400 mb-4">
              <Search className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2">جستجوی ذخیره شده‌ای وجود ندارد</h3>
            <p className="text-slate-600">جستجوهای خود را ذخیره کنید تا به راحتی به آن‌ها دسترسی داشته باشید</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SavedSearches;
