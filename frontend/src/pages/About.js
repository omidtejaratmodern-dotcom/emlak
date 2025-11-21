import React from 'react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { Users, Target, Award } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <div className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">درباره ما</h1>
          <p className="text-slate-300">آشنایی با پلتفرم Emlak Alphabet</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-bold mb-4">ما کی هستیم؟</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Emlak Alphabet یک پلتفرم جامع و پیشرفته برای خرید، فروش و اجاره املاک است. ما با ارائه خدمات حرفه‌ای و به‌روز، تلاش می‌کنیم تا فرآیند خرید و فروش ملک را آسان‌تر و سریع‌تر کنیم.
            </p>
            <p className="text-slate-700 leading-relaxed">
              با بیش از هزاران ملک ثبت شده و صدها مشاور متخصص، Emlak Alphabet بهترین انتخاب برای یافتن خانه رویایی شما است.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-[#FF6B6B]/10 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 text-[#FF6B6B]" />
              </div>
              <h3 className="font-semibold text-lg mb-2">تیم حرفه‌ای</h3>
              <p className="text-sm text-slate-600">مشاوران متخصص و باتجربه در سراسر کشور</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-[#FF6B6B]/10 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Target className="w-8 h-8 text-[#FF6B6B]" />
              </div>
              <h3 className="font-semibold text-lg mb-2">تمرکز بر مشتری</h3>
              <p className="text-sm text-slate-600">رضایت شما اولویت اول ماست</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-[#FF6B6B]/10 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Award className="w-8 h-8 text-[#FF6B6B]" />
              </div>
              <h3 className="font-semibold text-lg mb-2">برنده جوایز</h3>
              <p className="text-sm text-slate-600">برترین پلتفرم املاک در سال 2023</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
