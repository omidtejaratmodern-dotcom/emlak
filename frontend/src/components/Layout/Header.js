import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { Menu, Bell, User, LogOut, LayoutDashboard, Heart, MessageSquare } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '../ui/dropdown-menu';

const Header = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isRTL = i18n.language === 'fa';

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = lng;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="/emlak-alphabet-logo.png" 
              alt="Emlak Alphabet" 
              className="h-10 w-auto"
            />
            <span className="text-xl font-bold">Emlak Alphabet</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="hover:text-[#FF6B6B] transition-colors">
              {t('home')}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="hover:text-[#FF6B6B] transition-colors flex items-center gap-1">
                {t('properties')}
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRTL ? 'end' : 'start'}>
                <DropdownMenuItem onClick={() => navigate('/properties?listing_type=sale')}>
                  {t('forSale')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/properties?listing_type=rent')}>
                  {t('forRent')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/properties')}>
                  {t('all')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/agencies" className="hover:text-[#FF6B6B] transition-colors">
              {t('agencies')}
            </Link>
            <Link to="/agents" className="hover:text-[#FF6B6B] transition-colors">
              {t('agents')}
            </Link>
            <Link to="/blog" className="hover:text-[#FF6B6B] transition-colors">
              {t('blog')}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="hover:text-[#FF6B6B] transition-colors flex items-center gap-1">
                {t('pages')}
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRTL ? 'end' : 'start'}>
                <DropdownMenuItem onClick={() => navigate('/about')}>
                  {t('about')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/contact')}>
                  {t('contact')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger className="hidden md:block">
                <Button variant="ghost" size="sm" className="text-white">
                  {i18n.language.toUpperCase()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => changeLanguage('fa')}>🇮🇷 فارسی</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('en')}>🇬🇧 English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('de')}>🇩🇪 Deutsch</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('tr')}>🇹🇷 Türkçe</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('ru')}>🇷🇺 Русский</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {user ? (
              <>
                {/* Notifications */}
                <button className="relative hover:text-[#FF6B6B] transition-colors">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF6B6B] rounded-full text-xs flex items-center justify-center">3</span>
                </button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <button className="flex items-center gap-2 hover:text-[#FF6B6B] transition-colors">
                      <User className="w-5 h-5" />
                      <span className="hidden md:block">{user.username}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isRTL ? 'start' : 'end'}>
                    <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                      <LayoutDashboard className="w-4 h-4" />
                      <span>{t('dashboard')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/properties')}>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                      </svg>
                      <span>{t('myProperties')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/favorites')}>
                      <Heart className="w-4 h-4" />
                      <span>{t('favorites')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/messages')}>
                      <MessageSquare className="w-4 h-4" />
                      <span>{t('messages')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/profile')}>
                      <User className="w-4 h-4" />
                      <span>{t('profile')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                      <LogOut className="w-4 h-4" />
                      <span>{t('logout')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/login')}
                  className="text-white hover:text-[#FF6B6B]"
                >
                  {t('login')}
                </Button>
                <Button 
                  onClick={() => navigate('/register')}
                  className="bg-[#FF6B6B] hover:bg-[#ff5252] text-white"
                >
                  {t('register')}
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-700">
            <nav className="flex flex-col gap-4">
              <Link to="/" className="hover:text-[#FF6B6B] transition-colors">{t('home')}</Link>
              <Link to="/properties" className="hover:text-[#FF6B6B] transition-colors">{t('properties')}</Link>
              <Link to="/agencies" className="hover:text-[#FF6B6B] transition-colors">{t('agencies')}</Link>
              <Link to="/agents" className="hover:text-[#FF6B6B] transition-colors">{t('agents')}</Link>
              <Link to="/blog" className="hover:text-[#FF6B6B] transition-colors">{t('blog')}</Link>
              <Link to="/about" className="hover:text-[#FF6B6B] transition-colors">{t('about')}</Link>
              <Link to="/contact" className="hover:text-[#FF6B6B] transition-colors">{t('contact')}</Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
