import React from 'react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { GraduationCap, Code, Heart, Mail, Github, Linkedin, BookOpen } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-8">
              <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#ff5252] flex items-center justify-center shadow-2xl">
                <span className="text-5xl font-bold text-white">م.خ</span>
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4">محمد خاوری زاده</h1>
            <p className="text-xl text-slate-300 mb-6">دانشجوی حسابداری | علاقه‌مند به برنامه‌نویسی</p>
            <div className="flex justify-center gap-4 flex-wrap">
              <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm">Accounting Student</span>
              <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm">Developer</span>
              <span className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm">Tech Enthusiast</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* About Me */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold mb-6 text-slate-800 flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-[#FF6B6B]" />
              درباره من
            </h2>
            <div className="prose prose-lg max-w-none text-slate-700 leading-relaxed space-y-4">
              <p>
                سلام! من محمد خاوری زاده هستم، دانشجوی رشته حسابداری که علاقه زیادی به دنیای برنامه‌نویسی و تکنولوژی دارم. 
                ترکیب دانش حسابداری و مهارت‌های برنامه‌نویسی به من کمک می‌کند تا راه‌حل‌های خلاقانه‌ای برای چالش‌های کسب‌وکار ارائه دهم.
              </p>
              <p>
                اعتقاد دارم که آینده متعلق به افرادی است که می‌توانند بین حوزه‌های مختلف پل بزنند. 
                همین باعث شده تا من هم در کنار تحصیل در رشته حسابداری، به یادگیری و توسعه مهارت‌های برنامه‌نویسی بپردازم.
              </p>
            </div>
          </div>

          {/* Education & Interests */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Education */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#FF6B6B]/10 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-[#FF6B6B]" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">تحصیلات</h3>
              </div>
              <div className="space-y-4">
                <div className="border-r-4 border-[#FF6B6B] pr-4">
                  <h4 className="font-semibold text-lg text-slate-800">دانشجوی حسابداری</h4>
                  <p className="text-slate-600 mt-1">
                    تمرکز بر تحلیل مالی، مدیریت حساب‌ها و سیستم‌های اطلاعات حسابداری
                  </p>
                </div>
              </div>
            </div>

            {/* Programming Interest */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#FF6B6B]/10 rounded-lg flex items-center justify-center">
                  <Code className="w-6 h-6 text-[#FF6B6B]" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">علاقه‌مندی‌ها</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 bg-[#FF6B6B] rounded-full"></div>
                  <span>برنامه‌نویسی وب (Web Development)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 bg-[#FF6B6B] rounded-full"></div>
                  <span>سیستم‌های مالی و حسابداری</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 bg-[#FF6B6B] rounded-full"></div>
                  <span>تحلیل داده و گزارش‌سازی</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 bg-[#FF6B6B] rounded-full"></div>
                  <span>یادگیری تکنولوژی‌های جدید</span>
                </div>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FF6B6B]/10 rounded-lg flex items-center justify-center">
                <Code className="w-5 h-5 text-[#FF6B6B]" />
              </div>
              مهارت‌های برنامه‌نویسی
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['Python', 'JavaScript', 'React', 'HTML/CSS', 'SQL', 'Git', 'FastAPI', 'MongoDB'].map((skill) => (
                <div key={skill} className="bg-slate-50 border-2 border-slate-200 rounded-lg p-4 text-center hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all">
                  <span className="font-semibold text-slate-700">{skill}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Vision */}
          <div className="bg-gradient-to-br from-[#FF6B6B] to-[#ff5252] rounded-xl shadow-lg p-8 text-white">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-3">چشم‌انداز من</h3>
                <p className="text-white/90 leading-relaxed">
                  هدف من ایجاد پلی است بین دانش حسابداری و دنیای تکنولوژی. 
                  می‌خواهم با استفاده از هر دو حوزه، راه‌حل‌های نوآورانه‌ای برای کسب‌وکارها ایجاد کنم 
                  و به دیجیتالی شدن فرآیندهای مالی و حسابداری کمک کنم.
                </p>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">راه‌های ارتباطی</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a 
                href="mailto:mohammad.khavari@example.com" 
                className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all group"
              >
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-[#FF6B6B] transition-colors">
                  <Mail className="w-5 h-5 text-slate-600 group-hover:text-white" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">ایمیل</div>
                  <div className="font-semibold text-slate-700">ارسال ایمیل</div>
                </div>
              </a>

              <a 
                href="https://github.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all group"
              >
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-[#FF6B6B] transition-colors">
                  <Github className="w-5 h-5 text-slate-600 group-hover:text-white" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">گیت‌هاب</div>
                  <div className="font-semibold text-slate-700">پروژه‌ها</div>
                </div>
              </a>

              <a 
                href="https://linkedin.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all group"
              >
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-[#FF6B6B] transition-colors">
                  <Linkedin className="w-5 h-5 text-slate-600 group-hover:text-white" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">لینکدین</div>
                  <div className="font-semibold text-slate-700">پروفایل</div>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
