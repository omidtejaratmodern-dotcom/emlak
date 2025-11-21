import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-slate-900 text-white py-12 mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Logo & Description */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img 
                src="/emlak-alphabet-logo.png" 
                alt="Emlak Alphabet" 
                className="h-10 w-auto"
              />
              <span className="text-xl font-bold">Emlak Alphabet</span>
            </div>
            <p className="text-slate-400 text-sm">
              پلتفرم جامع خرید، فروش و اجاره املاک با بهترین خدمات و امکانات
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">دسترسی سریع</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('home')}</Link></li>
              <li><Link to="/properties" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('properties')}</Link></li>
              <li><Link to="/agencies" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('agencies')}</Link></li>
              <li><Link to="/agents" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('agents')}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">پشتیبانی</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('about')}</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">{t('contact')}</Link></li>
              <li><Link to="/terms" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">قوانین و مقررات</Link></li>
              <li><Link to="/privacy" className="text-slate-400 hover:text-[#FF6B6B] transition-colors">حریم خصوصی</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">تماس با ما</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>تهران، خیابان ولیعصر</li>
              <li>تلفن: 021-12345678</li>
              <li>ایمیل: info@emlak-alphabet.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-8 text-center text-sm text-slate-400">
          <p>© {new Date().getFullYear()} Emlak Alphabet - کلیه حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
