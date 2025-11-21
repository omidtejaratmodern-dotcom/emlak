import React, { useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { createProperty } from '../../lib/api';
import { toast } from '../../hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import DynamicFields from '../../components/DynamicFields';
import ImageUploader from '../../components/ImageUploader';
import MapPicker from '../../components/MapPicker';

const AddProperty = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'apartment',
    listing_type: 'sale',
    price: '',
    area: '',
    bedrooms: '',
    bathrooms: '',
    parking: '',
    floor: '',
    year_built: '',
    address: '',
    city: '',
    state: '',
    latitude: '',
    longitude: '',
    amenities: [],
    images: [],
    images_360: [],
    video_url: '',
    extra_fields: {}, // برای فیلدهای داینامیک
  });

  const amenitiesList = [
    'استخر',
    'باربیکیو',
    'پارکینگ',
    'تهویه هوا',
    'گرمایش مرکزی',
    'وای‌فای',
    'آسانسور',
    'انباری',
    'بالکن',
    'حیاط',
    'باغچه',
  ];

  const toggleAmenity = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleDynamicFieldChange = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      extra_fields: {
        ...prev.extra_fields,
        [fieldName]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const propertyData = {
        ...formData,
        price: parseFloat(formData.price),
        area: parseFloat(formData.area),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        parking: parseInt(formData.parking),
        floor: formData.floor ? parseInt(formData.floor) : null,
        year_built: formData.year_built ? parseInt(formData.year_built) : null,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      };

      await createProperty(propertyData);
      toast({
        title: 'موفقیت',
        description: 'ملک با موفقیت ثبت شد',
      });
      navigate('/dashboard/properties');
    } catch (error) {
      console.error('Failed to create property:', error);
      toast({
        title: 'خطا',
        description: error.response?.data?.detail || 'ثبت ملک ناموفق بود',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">افزودن ملک جدید</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">اطلاعات اصلی</h2>
            
            <div>
              <Label htmlFor="title">عنوان ملک *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">توضیحات *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={4}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="property_type">نوع ملک *</Label>
                <Select
                  value={formData.property_type}
                  onValueChange={(val) => setFormData({ ...formData, property_type: val })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">آپارتمان</SelectItem>
                    <SelectItem value="villa">ویلا</SelectItem>
                    <SelectItem value="house">خانه</SelectItem>
                    <SelectItem value="office">دفتر</SelectItem>
                    <SelectItem value="cottage">خانه کلنگی</SelectItem>
                    <SelectItem value="townhouse">خانه بیلاقی</SelectItem>
                    <SelectItem value="studio">استودیو</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="listing_type">نوع آگهی *</Label>
                <Select
                  value={formData.listing_type}
                  onValueChange={(val) => setFormData({ ...formData, listing_type: val })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">فروش</SelectItem>
                    <SelectItem value="rent">اجاره</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">جزئیات</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="price">قیمت (تومان) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="area">مساحت (متر مربع) *</Label>
                <Input
                  id="area"
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="bedrooms">تعداد اتاق خواب *</Label>
                <Input
                  id="bedrooms"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="bathrooms">تعداد حمام *</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="parking">تعداد پارکینگ *</Label>
                <Input
                  id="parking"
                  type="number"
                  value={formData.parking}
                  onChange={(e) => setFormData({ ...formData, parking: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="floor">طبقه</Label>
                <Input
                  id="floor"
                  type="number"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="year_built">سال ساخت</Label>
                <Input
                  id="year_built"
                  type="number"
                  value={formData.year_built}
                  onChange={(e) => setFormData({ ...formData, year_built: e.target.value })}
                  className="mt-1"
                  placeholder="1400"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">موقعیت</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">شهر *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="state">استان</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address">آدرس *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">عرض جغرافیایی</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  className="mt-1"
                  placeholder="35.7219"
                />
              </div>

              <div>
                <Label htmlFor="longitude">طول جغرافیایی</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  className="mt-1"
                  placeholder="51.3347"
                />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">امکانات</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {amenitiesList.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                  />
                  <span className="text-sm">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dynamic Custom Fields */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">سایر مشخصات</h2>
            <DynamicFields
              values={formData.extra_fields}
              onChange={handleDynamicFieldChange}
              mode="form"
              excludeFields={[
                'search',         // فیلد جستجو فقط در صفحه Properties لازم است
                'city',           // شهر در بخش موقعیت وجود دارد
                'listing_type',   // نوع آگهی در بخش اطلاعات اصلی وجود دارد
                'property_type',  // نوع ملک در بخش اطلاعات اصلی وجود دارد
                'bedrooms',       // تعداد اتاق در بخش جزئیات وجود دارد
                'price_range'     // قیمت در بخش جزئیات وجود دارد
              ]}
            />
          </div>

          {/* Images Upload */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">تصاویر و ویدیو</h2>
            
            {/* Regular Images */}
            <ImageUploader
              images={formData.images}
              onChange={(newImages) => setFormData({ ...formData, images: newImages })}
              maxImages={20}
              type="regular"
              label="تصاویر معمولی ملک"
            />

            {/* 360 Degree Images */}
            <ImageUploader
              images={formData.images_360}
              onChange={(newImages) => setFormData({ ...formData, images_360: newImages })}
              maxImages={5}
              type="360"
              label="تصاویر 360 درجه (پانوراما)"
            />

            {/* Video URL */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                لینک ویدیو (آپارات یا یوتیوب)
              </label>
              <Input
                type="url"
                placeholder="https://www.aparat.com/v/... یا https://www.youtube.com/watch?v=..."
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-1">
                می‌توانید لینک ویدیو از آپارات یا یوتیوب را وارد کنید
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={loading} className="bg-[#FF6B6B] hover:bg-[#ff5252]">
              {loading ? 'در حال ثبت...' : 'ثبت ملک'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/dashboard/properties')}
            >
              لغو
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default AddProperty;
