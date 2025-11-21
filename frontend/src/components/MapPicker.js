import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

/**
 * Component برای انتخاب موقعیت روی نقشه
 * @param {Object} position - موقعیت فعلی {lat, lng}
 * @param {Function} onPositionChange - callback برای تغییر موقعیت
 * @param {boolean} showRadius - نمایش دایره 200 متری
 */
const MapPicker = ({ position, onPositionChange, showRadius = false }) => {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  
  const defaultPosition = position || { lat: 35.6892, lng: 51.3890 }; // تهران

  // Component برای handle کردن کلیک روی نقشه
  const LocationMarker = () => {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        onPositionChange({ lat, lng });
        
        // Reverse Geocoding برای دریافت آدرس
        await fetchAddress(lat, lng);
      },
    });

    return position ? (
      <>
        <Marker position={[position.lat, position.lng]} />
        {showRadius && (
          <Circle
            center={[position.lat, position.lng]}
            radius={200}
            pathOptions={{ 
              color: '#FF6B6B', 
              fillColor: '#FF6B6B',
              fillOpacity: 0.2 
            }}
          />
        )}
      </>
    ) : null;
  };

  const fetchAddress = async (lat, lng) => {
    setLoading(true);
    try {
      // استفاده از Nominatim API برای Reverse Geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=fa`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        setAddress(data.display_name);
      }
    } catch (error) {
      console.error('خطا در دریافت آدرس:', error);
      setAddress('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (position) {
      fetchAddress(position.lat, position.lng);
    }
  }, []);

  return (
    <div className="space-y-3">
      <div style={{ height: '400px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
        <MapContainer
          center={[defaultPosition.lat, defaultPosition.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker />
        </MapContainer>
      </div>
      
      {/* نمایش آدرس */}
      {position && (
        <div className="bg-slate-50 p-3 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-700 mb-1">موقعیت انتخاب شده:</p>
              <p className="text-xs text-slate-600">
                عرض جغرافیایی: {position.lat.toFixed(6)}، طول جغرافیایی: {position.lng.toFixed(6)}
              </p>
              {loading && <p className="text-xs text-slate-500 mt-1">در حال دریافت آدرس...</p>}
              {!loading && address && (
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">{address}</p>
              )}
            </div>
          </div>
        </div>
      )}
      
      <p className="text-xs text-slate-500">
        💡 برای انتخاب موقعیت، روی نقشه کلیک کنید
      </p>
    </div>
  );
};

export default MapPicker;
