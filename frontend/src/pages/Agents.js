import React, { useEffect, useState } from 'react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { getAgents } from '../lib/api';
import { Phone, Mail, MapPin } from 'lucide-react';

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const response = await getAgents();
      setAgents(response.data.agents);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">مشاوران املاک</h1>
          <p className="text-slate-300">با بهترین مشاوران املاک آشنا شوید</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : agents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {agents.map((agent) => (
              <div key={agent.id} className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow">
                <div className="w-24 h-24 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl font-bold">{agent.username.charAt(0)}</span>
                </div>
                <h3 className="font-semibold text-lg mb-1">{agent.full_name || agent.username}</h3>
                <p className="text-sm text-slate-600 mb-4">مشاور املاک</p>
                <div className="space-y-2 text-sm text-slate-600 text-right">
                  {agent.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {agent.phone}
                    </div>
                  )}
                  {agent.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {agent.email}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-slate-600">مشاوری یافت نشد</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Agents;
