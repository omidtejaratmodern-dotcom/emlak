import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { getAgencies } from '../lib/api';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';

const Agencies = () => {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      const response = await getAgencies();
      setAgencies(response.data.agencies);
    } catch (error) {
      console.error('Failed to fetch agencies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">آژانس‌های املاک</h1>
          <p className="text-slate-300">بهترین آژانس‌های املاک را پیدا کنید</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : agencies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agencies.map((agency) => (
              <div key={agency.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-slate-200 rounded-lg flex items-center justify-center">
                    <span className="text-2xl font-bold">{agency.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{agency.name}</h3>
                    <p className="text-sm text-slate-600">{agency.total_properties} ملک</p>
                  </div>
                </div>
                <p className="text-slate-700 mb-4 line-clamp-2">{agency.description}</p>
                <div className="space-y-2 text-sm text-slate-600">
                  {agency.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {agency.address}
                    </div>
                  )}
                  {agency.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {agency.phone}
                    </div>
                  )}
                  {agency.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {agency.email}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-slate-600">آژانسی یافت نشد</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Agencies;
