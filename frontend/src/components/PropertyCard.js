import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bed, Bath, Car, Maximize } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { addFavorite, removeFavorite, getFavorites } from '../lib/api';
import { toast } from 'sonner';

const PropertyCard = ({ property, onFavoriteChange }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isRTL = i18n.language === 'fa';
  const [isFavorite, setIsFavorite] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      checkFavoriteStatus();
    }
  }, [user, property.id]);

  const checkFavoriteStatus = async () => {
    try {
      const response = await getFavorites();
      const favorites = response.data.favorites || [];
      setIsFavorite(favorites.some(fav => fav.property_id === property.id));
    } catch (error) {
      console.error('Failed to check favorite status:', error);
    }
  };

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('برای افزودن به علاقه‌مندی‌ها باید وارد شوید');
      return;
    }

    if (isUpdating) return;

    setIsUpdating(true);
    try {
      if (isFavorite) {
        await removeFavorite(property.id);
        toast.success('از علاقه‌مندی‌ها حذف شد');
        setIsFavorite(false);
      } else {
        await addFavorite(property.id);
        toast.success('به علاقه‌مندی‌ها اضافه شد');
        setIsFavorite(true);
      }
      
      // Notify parent component
      if (onFavoriteChange) {
        onFavoriteChange(property.id, !isFavorite);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error('خطا در انجام عملیات');
    } finally {
      setIsUpdating(false);
    }
  };

  const formatPrice = (price) => {
    if (isRTL) {
      return `${price.toLocaleString('fa-IR')} تومان`;
    }
    return `$${price.toLocaleString()}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
      {/* Image */}
      <div className="relative overflow-hidden">
        <Link to={`/properties/${property.id}`}>
          <img
            src={property.images?.[0] || 'https://via.placeholder.com/400x300'}
            alt={property.title}
            className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </Link>
        
        {/* Featured Badge */}
        {property.featured && (
          <div className="absolute top-4 left-4 bg-[#FF6B6B] text-white px-3 py-1 rounded-full text-sm font-semibold">
            ویژه
          </div>
        )}

        {/* Favorite Button */}
        <button 
          onClick={handleToggleFavorite}
          disabled={isUpdating}
          className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 ${
            isFavorite 
              ? 'bg-[#FF6B6B] text-white' 
              : 'bg-white text-slate-600 hover:bg-[#FF6B6B] hover:text-white'
          } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Status */}
        <div className="absolute bottom-4 left-4 bg-white px-3 py-1 rounded text-sm font-semibold">
          {property.listing_type === 'sale' ? 'برای فروش' : 'برای اجاره'}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price */}
        <div className="text-2xl font-bold text-[#FF6B6B] mb-2">
          {formatPrice(property.price)}
        </div>

        {/* Title */}
        <Link to={`/properties/${property.id}`}>
          <h3 className="text-lg font-semibold text-slate-800 hover:text-[#FF6B6B] transition-colors mb-2 line-clamp-1">
            {property.title}
          </h3>
        </Link>

        {/* Location */}
        <p className="text-slate-600 text-sm mb-4 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
          {property.city}, {property.address}
        </p>

        {/* Specs */}
        <div className="flex items-center justify-between text-slate-600 text-sm border-t pt-3">
          <div className="flex items-center gap-1">
            <Bed className="w-4 h-4" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="w-4 h-4" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Car className="w-4 h-4" />
            <span>{property.parking}</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize className="w-4 h-4" />
            <span>{property.area} متر</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
