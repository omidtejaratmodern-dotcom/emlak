import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import SearchBar from '../components/SearchBar';
import PropertyCard from '../components/PropertyCard';
import { getProperties, getCategoryStats } from '../lib/api';
import { Home as HomeIcon, DollarSign, Key } from 'lucide-react';

const Home = () => {
  const { t } = useTranslation();
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [propertiesRes, categoriesRes] = await Promise.all([
        getProperties({ featured: true, limit: 6 }),
        getCategoryStats()
      ]);
      setFeaturedProperties(propertiesRes.data.properties);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const propertyTypes = [
    { id: 'apartment', name: 'آپارتمان\u200cها', icon: '🏢', count: 12 },
    { id: 'villa', name: 'ویلا', icon: '🏡', count: 4 },
    { id: 'house', name: 'خانه', icon: '🏠', count: 7 },
    { id: 'office', name: 'دفتر', icon: '🏢', count: 4 },
    { id: 'cottage', name: 'خانه کلنگی', icon: '🏘️', count: 3 },
    { id: 'townhouse', name: 'خانه بیلاقی', icon: '🏘️', count: 1 },
    { id: 'studio', name: 'زیر شیروانی', icon: '🏠', count: 3 },
  ];

  const services = [
    {
      icon: <HomeIcon className="w-12 h-12 text-[#FF6B6B]" />,
      title: 'خرید ملک',
      description: 'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ',
    },
    {
      icon: <DollarSign className="w-12 h-12 text-[#FF6B6B]" />,
      title: 'فروش ملک',
      description: 'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ',
    },
    {
      icon: <Key className="w-12 h-12 text-[#FF6B6B]" />,
      title: 'اجاره ملک',
      description: 'لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ',
    },
  ];

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section
        className="relative bg-slate-900 text-white py-32"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-slate-900/70"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-4">خانه رویایی خود را پیدا کنید!</h1>
            <p className="text-xl mb-8 text-slate-200">
              بهترین پلتفرم برای خرید، فروش و اجاره املاک
            </p>
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Property Types */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">انواع آپارتمان ها را بشناسید</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {propertyTypes.map((type) => (
              <Link
                key={type.id}
                to={`/properties?property_type=${type.id}`}
                className="bg-white rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-300 group"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{type.icon}</div>
                <h3 className="font-semibold text-slate-800 mb-1">{type.name}</h3>
                <p className="text-sm text-slate-600">{type.count} ملک</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold">بهترین خانه ها با بیشترین امکانات</h2>
            <Link to="/properties" className="text-[#FF6B6B] hover:underline">
              مشاهده همه →
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">خدمات ما</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div key={index} className="bg-white rounded-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
                <div className="flex justify-center mb-4">{service.icon}</div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-slate-600 mb-6">{service.description}</p>
                <button className="text-[#FF6B6B] font-semibold hover:underline">
                  بیشتر بدانید →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
