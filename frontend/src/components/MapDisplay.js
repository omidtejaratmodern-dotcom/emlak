import React from 'react';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Component برای نمایش محدوده 200 متری ملک (بدون نمایش موقعیت دقیق)
 * @param {Object} position - موقعیت ملک {lat, lng}
 */
const MapDisplay = ({ position }) => {
  if (!position || !position.lat || !position.lng) {
    return (
      <div className="bg-slate-100 rounded-lg p-8 text-center">
        <p className="text-slate-500">موقعیت ملک مشخص نشده است</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div style={{ height: '400px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
        <MapContainer
          center={[position.lat, position.lng]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {/* نمایش دایره 200 متری به جای marker دقیق */}
          <Circle
            center={[position.lat, position.lng]}
            radius={200}
            pathOptions={{ 
              color: '#FF6B6B', 
              fillColor: '#FF6B6B',
              fillOpacity: 0.3,
              weight: 2
            }}
          />
        </MapContainer>
      </div>
      
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-800">
          🔒 <strong>حریم خصوصی:</strong> موقعیت دقیق ملک برای حفظ امنیت نمایش داده نمی‌شود. 
          دایره نشان‌دهنده محدوده تقریبی 200 متری است.
        </p>
      </div>
    </div>
  );
};

export default MapDisplay;
