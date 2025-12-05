import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Home, 
  Heart, 
  MessageSquare, 
  User, 
  Search,
  Plus,
  LogOut,
  Settings,
  Star,
  Sliders,
  BookmarkCheck,
  Smartphone,
  Building2,
  Users,
  Map,
  Mail
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'پیشخوان', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/properties', icon: Home, label: 'املاک من', roles: ['agent', 'agency', 'admin'] },
    { path: '/dashboard/favorites', icon: Heart, label: 'مورد علاقه من', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/reviews', icon: Star, label: 'نقد و بررسی ها', roles: ['agent', 'agency', 'admin'] },
    { path: '/dashboard/messages', icon: MessageSquare, label: 'پیام ها', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/saved-searches', icon: Search, label: 'جستجوی ذخیره شده من', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/add-property', icon: Plus, label: 'افزودن ملک', roles: ['agent', 'agency', 'admin'] },
    { path: '/dashboard/profile', icon: User, label: 'پروفایل', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/settings', icon: Settings, label: 'تغییر رمز عبور', roles: ['agent', 'agency', 'admin', 'user'] },
    { path: '/dashboard/admin/users', icon: Users, label: '🔧 مدیریت کاربران', roles: ['admin'], isDivider: true },
    { path: '/dashboard/admin/properties', icon: Building2, label: '🔧 مدیریت همه املاک', roles: ['admin'] },
    { path: '/dashboard/admin/favorites', icon: Heart, label: '🔧 مدیریت علاقه‌مندی‌ها', roles: ['admin'] },
    { path: '/dashboard/admin/reviews', icon: Star, label: '🔧 مدیریت نقدها', roles: ['admin'] },
    { path: '/dashboard/admin/saved-searches', icon: BookmarkCheck, label: '🔧 مدیریت جستجوهای ذخیره شده', roles: ['admin'] },
    { path: '/dashboard/admin/search-fields', icon: Sliders, label: '🔧 مدیریت فیلدهای جستجو', roles: ['admin'] },
    { path: '/dashboard/admin/sms-settings', icon: Smartphone, label: '🔧 تنظیمات پیامک', roles: ['admin'] },
    { path: '/dashboard/admin/email-settings', icon: Mail, label: '🔧 تنظیمات ایمیل (SMTP)', roles: ['admin'] },
    { path: '/dashboard/admin/map-settings', icon: Map, label: '🔧 تنظیمات نقشه', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user?.role || 'user')
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#FF6B6B] rounded-full flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                  <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                </svg>
              </div>
              <span className="text-xl font-bold">Emlak Alphabet</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-lg font-semibold">سلام {user?.username}</span>
            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-slate-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-24">
              <nav className="space-y-1">
                {filteredMenuItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <React.Fragment key={item.path}>
                      {item.isDivider && index > 0 && (
                        <div className="border-t border-gray-200 my-2"></div>
                      )}
                      <Link
                        to={item.path}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-[#FF6B6B] text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </Link>
                    </React.Fragment>
                  );
                })}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>خروج</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
