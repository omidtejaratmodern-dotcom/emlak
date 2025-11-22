import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { getProperty, updateProperty } from '../../lib/api';
import { toast } from 'sonner';
import { useNavigate, useParams } from 'react-router-dom';
import DynamicFields from '../../components/DynamicFields';
import ImageUploader from '../../components/ImageUploader';
import MapPicker from '../../components/MapPicker';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    extra_fields: {},
  });

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const response = await getProperty(id);
      const property = response.data;
      
      setFormData({
        title: property.title || '',
        description: property.description || '',
        property_type: property.property_type || 'apartment',
        listing_type: property.listing_type || 'sale',
        price: property.price || '',
        area: property.area || '',
        bedrooms: property.bedrooms || '',
        bathrooms: property.bathrooms || '',
        parking: property.parking || '',
        floor: property.floor || '',
        year_built: property.year_built || '',
        address: property.address || '',
        city: property.city || '',
        state: property.state || '',
        latitude: property.latitude || '',
        longitude: property.longitude || '',
        amenities: property.amenities || [],
        images: property.images || [],
        images_360: property.panorama_images || [],
        video_url: property.video_url || '',
        extra_fields: property.extra_fields || {},
      });
    } catch (error) {
      console.error('Failed to fetch property:', error);
      toast.error('خطا در دریافت اطلاعات ملک');
    } finally {
      setLoading(false);
    }
  };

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
    'محوطه سبز',
    'سالن ورزش',
    'نگهبانی 24 ساعته',
  ];

  const handleAmenityToggle = (amenity) => {
    if (formData.amenities.includes(amenity)) {
      setFormData({
        ...formData,
        amenities: formData.amenities.filter((a) => a !== amenity),
      });
    } else {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, amenity],
      });
    }
  };

  const handleDynamicFieldChange = (fieldName, value) => {
    setFormData({
      ...formData,
      extra_fields: {
        ...formData.extra_fields,
        [fieldName]: value,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Validation
      if (!formData.title || !formData.price || !formData.area) {
        toast.error('لطفا فیلدهای الزامی را پر کنید');
        setSaving(false);
        return;
      }

      const propertyData = {
        ...formData,
        price: parseFloat(formData.price),
        area: parseFloat(formData.area),
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : 0,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : 0,
        parking: formData.parking ? parseInt(formData.parking) : 0,
        floor: formData.floor ? parseInt(formData.floor) : null,
        year_built: formData.year_built ? parseInt(formData.year_built) : null,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        panorama_images: formData.images_360,
      };

      await updateProperty(id, propertyData);

      toast.success('ملک با موفقیت به‌روزرسانی شد');
      navigate('/dashboard/properties');
    } catch (error) {
      console.error('Failed to update property:', error);
      toast.error('خطا در به‌روزرسانی ملک');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">ویرایش ملک</h1>
          <p className="text-slate-600 mt-2">ویرایش اطلاعات ملک</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* اطلاعات اصلی */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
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
              <Label htmlFor="description">توضیحات</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="property_type">نوع ملک</Label>
                <Select
                  value={formData.property_type}
                  onValueChange={(value) => setFormData({ ...formData, property_type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">آپارتمان</SelectItem>
                    <SelectItem value="villa">ویلا</SelectItem>
                    <SelectItem value="house">خانه</SelectItem>
                    <SelectItem value="office">دفتر</SelectItem>
                    <SelectItem value="land">زمین</SelectItem>
                    <SelectItem value="commercial">تجاری</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="listing_type">نوع آگهی</Label>
                <Select
                  value={formData.listing_type}
                  onValueChange={(value) => setFormData({ ...formData, listing_type: value })}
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

          {/* جزئیات */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">جزئیات</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <Label htmlFor="bedrooms">تعداد اتاق خواب</Label>
                <Input
                  id="bedrooms"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="bathrooms">تعداد حمام</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="parking">تعداد پارکینگ</Label>
                <Input
                  id="parking"
                  type="number"
                  value={formData.parking}
                  onChange={(e) => setFormData({ ...formData, parking: e.target.value })}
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
            </div>

            <div>
              <Label htmlFor="year_built">سال ساخت</Label>
              <Input
                id="year_built"
                type="number"
                value={formData.year_built}
                onChange={(e) => setFormData({ ...formData, year_built: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          {/* موقعیت */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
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

            <div>
              <Label>موقعیت روی نقشه</Label>
              <div className="mt-2">
                <MapPicker
                  position={
                    formData.latitude && formData.longitude
                      ? { lat: parseFloat(formData.latitude), lng: parseFloat(formData.longitude) }
                      : null
                  }
                  onPositionChange={(pos) => {
                    setFormData({
                      ...formData,
                      latitude: pos.lat.toString(),
                      longitude: pos.lng.toString(),
                    });
                  }}
                  showRadius={true}
                />
              </div>
            </div>
          </div>

          {/* امکانات */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">امکانات</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {amenitiesList.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                    className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                  />
                  <span className="text-sm">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* تصاویر و ویدیو */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">تصاویر و ویدیو</h2>

            <div>
              <Label>تصاویر ملک</Label>
              <ImageUploader
                images={formData.images}
                onImagesChange={(images) => setFormData({ ...formData, images })}
              />
            </div>

            <div>
              <Label htmlFor="video_url">لینک ویدیو (YouTube یا Aparat)</Label>
              <Input
                id="video_url"
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1"
              />
            </div>
          </div>

          {/* سایر مشخصات */}
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">سایر مشخصات</h2>
            <DynamicFields
              values={formData.extra_fields}
              onChange={handleDynamicFieldChange}
              mode="form"
              excludeFields={[
                'search',
                'city',
                'listing_type',
                'property_type',
                'bedrooms',
                'price_range',
              ]}
            />
          </div>

          {/* دکمه‌ها */}
          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#FF6B6B] hover:bg-[#ff5252]"
            >
              {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/dashboard/properties')}
            >
              انصراف
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default EditProperty;
