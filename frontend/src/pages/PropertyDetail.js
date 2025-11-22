import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { getProperty, addFavorite, removeFavorite, getFavorites, createLead } from '../lib/api';
import { Bed, Bath, Car, Maximize, Heart, Share2, MapPin, Phone, Mail, Copy, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import MapDisplay from '../components/MapDisplay';

const PropertyDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    viewing_date: '',
    viewing_time: ''
  });
  const [submittingLead, setSubmittingLead] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    fetchProperty();
    if (user) {
      checkFavoriteStatus();
    }
  }, [id, user]);

  const fetchProperty = async () => {
    try {
      const response = await getProperty(id);
      setProperty(response.data);
    } catch (error) {
      console.error('Failed to fetch property:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    try {
      const response = await getFavorites();
      const favorites = response.data.favorites || [];
      setIsFavorite(favorites.some(fav => fav.property_id === id));
    } catch (error) {
      console.error('Failed to check favorite status:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error('برای افزودن به علاقه‌مندی‌ها باید وارد شوید');
      return;
    }

    try {
      if (isFavorite) {
        await removeFavorite(id);
        toast.success('از علاقه‌مندی‌ها حذف شد');
        setIsFavorite(false);
      } else {
        await addFavorite(id);
        toast.success('به علاقه‌مندی‌ها اضافه شد');
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error('خطا در انجام عملیات');
    }
  };

  const handleShare = async () => {
    if (!property) {
      toast.error('اطلاعات ملک بارگذاری نشده است');
      return;
    }

    const url = window.location.href;
    
    // بررسی اینکه آیا Web Share API در دسترس است (معمولاً موبایل)
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title || 'ملک',
          text: property.description || 'مشاهده این ملک',
          url: url,
        });
        toast.success('اشتراک‌گذاری با موفقیت انجام شد');
      } catch (error) {
        // اگر کاربر کنسل کرد، هیچ کاری نکن
        if (error.name === 'AbortError') {
          console.log('Share cancelled');
        } else {
          // اگر خطا داشت، modal را نمایش بده
          setShowShareModal(true);
        }
      }
    } else {
      // در دسکتاپ یا مرورگرهایی که Web Share API ندارند، modal را نمایش بده
      setShowShareModal(true);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('لینک کپی شد');
    }).catch(() => {
      toast.error('خطا در کپی کردن لینک');
    });
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    
    if (!leadForm.name || !leadForm.phone) {
      toast.error('لطفا نام و شماره تلفن را وارد کنید');
      return;
    }

    setSubmittingLead(true);
    try {
      await createLead({
        property_id: id,
        name: leadForm.name,
        email: leadForm.email,
        phone: leadForm.phone,
        message: leadForm.message
      });
      
      toast.success('درخواست شما با موفقیت ارسال شد');
      setLeadForm({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      console.error('Failed to submit lead:', error);
      toast.error('خطا در ارسال درخواست');
    } finally {
      setSubmittingLead(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div>
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">ملک یافت نشد</h1>
          <Link to="/properties" className="text-[#FF6B6B] hover:underline">بازگشت به لیست املاک</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-6">
          <Link to="/" className="hover:text-[#FF6B6B]">خانه</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-[#FF6B6B]">املاک</Link>
          <span>/</span>
          <span className="text-slate-900">{property.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="mb-6">
              <div className="relative mb-4 rounded-lg overflow-hidden">
                <img
                  src={property.images[selectedImage] || 'https://via.placeholder.com/800x600'}
                  alt={property.title}
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={handleToggleFavorite}
                    className={`bg-white p-3 rounded-full transition-colors ${
                      isFavorite 
                        ? 'bg-[#FF6B6B] text-white' 
                        : 'hover:bg-[#FF6B6B] hover:text-white'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button 
                    onClick={handleShare}
                    className="bg-white p-3 rounded-full hover:bg-[#FF6B6B] hover:text-white transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              <div className="grid grid-cols-4 gap-4">
                {property.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? 'border-[#FF6B6B]' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt={`${property.title} ${index + 1}`} className="w-full h-24 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Details */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                  <p className="text-slate-600 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {property.address}, {property.city}
                  </p>
                </div>
                <div className="text-3xl font-bold text-[#FF6B6B]">
                  {property.price.toLocaleString('fa-IR')} تومان
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-4 gap-4 py-6 border-y">
                <div className="text-center">
                  <Bed className="w-6 h-6 mx-auto mb-2 text-[#FF6B6B]" />
                  <div className="font-semibold">{property.bedrooms}</div>
                  <div className="text-sm text-slate-600">اتاق خواب</div>
                </div>
                <div className="text-center">
                  <Bath className="w-6 h-6 mx-auto mb-2 text-[#FF6B6B]" />
                  <div className="font-semibold">{property.bathrooms}</div>
                  <div className="text-sm text-slate-600">حمام</div>
                </div>
                <div className="text-center">
                  <Car className="w-6 h-6 mx-auto mb-2 text-[#FF6B6B]" />
                  <div className="font-semibold">{property.parking}</div>
                  <div className="text-sm text-slate-600">پارکینگ</div>
                </div>
                <div className="text-center">
                  <Maximize className="w-6 h-6 mx-auto mb-2 text-[#FF6B6B]" />
                  <div className="font-semibold">{property.area}</div>
                  <div className="text-sm text-slate-600">متر مربع</div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <h2 className="text-xl font-bold mb-3">توضیحات</h2>
                <p className="text-slate-700 leading-relaxed">{property.description}</p>
              </div>

              {/* Amenities */}
              {property.amenities && property.amenities.length > 0 && (
                <div className="mt-6">
                  <h2 className="text-xl font-bold mb-3">امکانات</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2 text-slate-700">
                        <div className="w-2 h-2 bg-[#FF6B6B] rounded-full"></div>
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* نقشه محدوده ملک */}
              {property.latitude && property.longitude && (
                <div className="mt-6">
                  <h2 className="text-xl font-bold mb-3">
                    <MapPin className="inline w-5 h-5 ml-2" />
                    موقعیت ملک
                  </h2>
                  <MapDisplay
                    position={{
                      lat: property.latitude,
                      lng: property.longitude
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Contact Form */}
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-4">درخواست بازدید</h3>
              <form className="space-y-4" onSubmit={handleLeadSubmit}>
                <div>
                  <Label htmlFor="name">نام و نام خانوادگی *</Label>
                  <Input 
                    id="name" 
                    placeholder="نام خود را وارد کنید" 
                    className="mt-1"
                    value={leadForm.name}
                    onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">ایمیل *</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="ایمیل خود را وارد کنید" 
                    className="mt-1"
                    value={leadForm.email}
                    onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">تلفن *</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="شماره تلفن خود را وارد کنید" 
                    className="mt-1"
                    value={leadForm.phone}
                    onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="message">پیام</Label>
                  <Textarea
                    id="message"
                    placeholder="پیام خود را بنویسید..."
                    rows={4}
                    className="mt-1"
                    value={leadForm.message}
                    onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={submittingLead}
                  className="w-full bg-[#FF6B6B] hover:bg-[#ff5252]"
                >
                  {submittingLead ? 'در حال ارسال...' : 'ارسال درخواست'}
                </Button>
              </form>

              {/* Agent Info */}
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold">A</span>
                  </div>
                  <div>
                    <div className="font-semibold">علی توفان</div>
                    <div className="text-sm text-slate-600">مشاور املاک</div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <a href="tel:09196479967" className="flex items-center gap-2 text-slate-700 hover:text-[#FF6B6B]">
                    <Phone className="w-4 h-4" />
                    09196479967
                  </a>
                  <a href="mailto:agent@Emlak Alphabet.com" className="flex items-center gap-2 text-slate-700 hover:text-[#FF6B6B]">
                    <Mail className="w-4 h-4" />
                    agent@Emlak Alphabet.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">اشتراک‌گذاری ملک</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 mb-4">
              لینک این ملک را کپی کنید و با دیگران به اشتراک بگذارید:
            </p>
            
            <div className="flex gap-2 mb-4">
              <Input
                value={window.location.href}
                readOnly
                className="flex-1"
              />
              <Button
                onClick={() => {
                  copyToClipboard(window.location.href);
                  setShowShareModal(false);
                }}
                className="bg-[#FF6B6B] hover:bg-[#ff5252]"
              >
                <Copy className="w-4 h-4 ml-2" />
                کپی
              </Button>
            </div>

            <div className="border-t pt-4">
              <p className="text-xs text-slate-500 mb-3">یا از طریق:</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    window.open(`https://wa.me/?text=${encodeURIComponent(property.title + ' - ' + window.location.href)}`, '_blank');
                    setShowShareModal(false);
                  }}
                  className="flex-1 bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition-colors text-sm"
                >
                  واتساپ
                </button>
                <button
                  onClick={() => {
                    window.open(`https://telegram.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(property.title)}`, '_blank');
                    setShowShareModal(false);
                  }}
                  className="flex-1 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors text-sm"
                >
                  تلگرام
                </button>
                <button
                  onClick={() => {
                    window.open(`mailto:?subject=${encodeURIComponent(property.title)}&body=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareModal(false);
                  }}
                  className="flex-1 bg-slate-500 text-white py-2 px-4 rounded hover:bg-slate-600 transition-colors text-sm"
                >
                  ایمیل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetail;
