import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import PropertyCard from '../components/PropertyCard';
import { getProperties, createSavedSearch } from '../lib/api';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import DynamicFields from '../components/DynamicFields';

const Properties = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [searchName, setSearchName] = useState('');
  
  const [filters, setFilters] = useState({
    listing_type: searchParams.get('listing_type') || '',
    property_type: searchParams.get('property_type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    city: searchParams.get('city') || '',
    search: searchParams.get('search') || '',
  });

  useEffect(() => {
    fetchProperties();
  }, [searchParams]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(searchParams);
      const response = await getProperties(params);
      setProperties(response.data.properties);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    setSearchParams(params);
  };

  const resetFilters = () => {
    setFilters({
      listing_type: '',
      property_type: '',
      min_price: '',
      max_price: '',
      bedrooms: '',
      city: '',
      search: '',
    });
    setSearchParams(new URLSearchParams());
  };

  const handleSaveSearch = async () => {
    if (!user) {
      toast.error('برای ذخیره جستجو باید وارد شوید');
      return;
    }

    // Check if any filter is applied
    const hasFilters = Object.values(filters).some(v => v);
    if (!hasFilters) {
      toast.error('لطفا ابتدا فیلترها را اعمال کنید');
      return;
    }

    setShowSaveModal(true);
  };

  const saveSear = async () => {
    if (!searchName.trim()) {
      toast.error('لطفا نام جستجو را وارد کنید');
      return;
    }

    try {
      // Filter out empty values
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value)
      );

      await createSavedSearch({
        name: searchName,
        filters: activeFilters,
        notify: true
      });

      toast.success('جستجو با موفقیت ذخیره شد');
      setShowSaveModal(false);
      setSearchName('');
    } catch (error) {
      console.error('Failed to save search:', error);
      toast.error('خطا در ذخیره جستجو');
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  فیلترها
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveSearch}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    ذخیره جستجو
                  </button>
                  <button
                    onClick={resetFilters}
                    className="text-sm text-[#FF6B6B] hover:underline"
                  >
                    پاک کردن
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {/* Search */}
                <div>
                  <label className="block text-sm font-semibold mb-2">جستجو</label>
                  <Input
                    placeholder="جستجو..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                </div>

                {/* Listing Type */}
                <div>
                  <label className="block text-sm font-semibold mb-2">نوع آگهی</label>
                  <Select value={filters.listing_type} onValueChange={(val) => handleFilterChange('listing_type', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب کنید" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sale">فروش</SelectItem>
                      <SelectItem value="rent">اجاره</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Property Type */}
                <div>
                  <label className="block text-sm font-semibold mb-2">نوع ملک</label>
                  <Select value={filters.property_type} onValueChange={(val) => handleFilterChange('property_type', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب کنید" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">آپارتمان</SelectItem>
                      <SelectItem value="villa">ویلا</SelectItem>
                      <SelectItem value="house">خانه</SelectItem>
                      <SelectItem value="office">دفتر</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* City */}
                <div>
                  <label className="block text-sm font-semibold mb-2">شهر</label>
                  <Input
                    placeholder="نام شهر..."
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                  />
                </div>

                {/* Bedrooms */}
                <div>
                  <label className="block text-sm font-semibold mb-2">تعداد اتاق</label>
                  <Select value={filters.bedrooms} onValueChange={(val) => handleFilterChange('bedrooms', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب کنید" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold mb-2">محدوده قیمت</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      placeholder="حداقل"
                      value={filters.min_price}
                      onChange={(e) => handleFilterChange('min_price', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="حداکثر"
                      value={filters.max_price}
                      onChange={(e) => handleFilterChange('max_price', e.target.value)}
                    />
                  </div>
                </div>

                <Button onClick={applyFilters} className="w-full bg-[#FF6B6B] hover:bg-[#ff5252]">
                  <Search className="w-4 h-4 ml-2" />
                  اعمال فیلتر
                </Button>
              </div>
            </div>
          </div>

          {/* Properties Grid */}
          <div className="flex-1">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">لیست املاک</h1>
              <p className="text-slate-600">{total} ملک یافت شد</p>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : properties.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-slate-600 text-lg">ملکی یافت نشد</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Save Search Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">ذخیره جستجو</h3>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">نام جستجو</label>
              <Input
                placeholder="مثال: آپارتمان 2 خوابه در تهران"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    saveSear();
                  }
                }}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSaveModal(false);
                  setSearchName('');
                }}
              >
                انصراف
              </Button>
              <Button
                onClick={saveSear}
                className="bg-[#FF6B6B] hover:bg-[#ff5252]"
              >
                ذخیره
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Properties;
