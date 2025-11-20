import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { getDashboardStats } from '../../lib/api';
import { Home, Heart, MessageSquare, Star, TrendingUp, Users } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatCards = () => {
    if (user?.role === 'admin') {
      return [
        { title: 'کل املاک', value: stats?.total_properties || 0, icon: Home, color: 'bg-blue-500' },
        { title: 'کل کاربران', value: stats?.total_users || 0, icon: Users, color: 'bg-green-500' },
        { title: 'کل آژانس‌ها', value: stats?.total_agencies || 0, icon: TrendingUp, color: 'bg-purple-500' },
        { title: 'کل درخواست‌ها', value: stats?.total_leads || 0, icon: MessageSquare, color: 'bg-orange-500' },
      ];
    } else if (user?.role === 'agent' || user?.role === 'agency') {
      return [
        { title: 'کل املاک', value: stats?.total_properties || 0, icon: Home, color: 'bg-blue-500' },
        { title: 'منتشر شده', value: stats?.published || 0, icon: TrendingUp, color: 'bg-green-500' },
        { title: 'در انتظار', value: stats?.pending || 0, icon: MessageSquare, color: 'bg-yellow-500' },
        { title: 'درخواست‌ها', value: stats?.total_leads || 0, icon: Star, color: 'bg-orange-500' },
      ];
    } else {
      return [
        { title: 'علاقه‌مندی‌ها', value: stats?.total_favorites || 0, icon: Heart, color: 'bg-red-500' },
        { title: 'جستجوهای ذخیره شده', value: stats?.total_searches || 0, icon: TrendingUp, color: 'bg-blue-500' },
        { title: 'پیام‌ها', value: stats?.total_messages || 0, icon: MessageSquare, color: 'bg-green-500' },
      ];
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">پیشخوان</h1>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {getStatCards().map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm mb-1">{stat.title}</p>
                        <p className="text-3xl font-bold">{stat.value}</p>
                      </div>
                      <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Welcome Message */}
            <div className="bg-gradient-to-r from-[#FF6B6B] to-[#ff8585] rounded-lg shadow-md p-8 text-white mb-8">
              <h2 className="text-2xl font-bold mb-2">سلام {user?.full_name || user?.username}!</h2>
              <p className="text-white/90">
                به پنل کاربری خود خوش آمدید. از اینجا می‌توانید املاک خود را مدیریت کنید.
              </p>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold mb-4">فعالیت اخیر</h3>
              <p className="text-slate-600">فعالیت جدیدی وجود ندارد</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
