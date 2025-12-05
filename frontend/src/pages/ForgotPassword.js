import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import axios from 'axios';
import { ArrowRight, Mail, Check } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: email, 2: code + new password
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSendCode = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('لطفا ایمیل خود را وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/forgot-password`, { email });
      
      // Check what methods were used
      const sentVia = response.data?.sent_via || [];
      
      if (sentVia.length > 0) {
        const methods = sentVia.map(m => m === 'email' ? 'ایمیل' : 'پیامک').join(' و ');
        toast.success(`کد بازیابی از طریق ${methods} ارسال شد`);
      } else {
        toast.success('در صورت وجود حساب، کد بازیابی ارسال شده است');
      }
      
      setStep(2);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.detail || 'خطا در ارسال کد بازیابی');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!resetCode || !newPassword || !confirmPassword) {
      toast.error('لطفا تمام فیلدها را پر کنید');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('رمز عبور باید حداقل 6 کاراکتر باشد');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('رمز عبور و تکرار آن یکسان نیستند');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/reset-password`, {
        email,
        code: resetCode,
        new_password: newPassword
      });
      toast.success('رمز عبور با موفقیت تغییر کرد');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.detail || 'خطا در تغییر رمز عبور. کد نامعتبر است یا منقضی شده');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center gap-2 mb-6">
            <div className="w-12 h-12 bg-[#FF6B6B] rounded-full flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-7 h-7">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
            </div>
            <span className="text-2xl font-bold">Emlak Alphabet</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">فراموشی رمز عبور</h2>
          <p className="mt-2 text-sm text-gray-600">
            {step === 1 
              ? 'ایمیل خود را وارد کنید تا کد بازیابی برای شما ارسال شود'
              : 'کد بازیابی و رمز عبور جدید را وارد کنید'
            }
          </p>
        </div>

        {step === 1 ? (
          <form className="mt-8 space-y-6" onSubmit={handleSendCode}>
            <div className="bg-white shadow-md rounded-lg p-6">
              <div>
                <Label htmlFor="email">ایمیل</Label>
                <div className="mt-1 relative">
                  <Mail className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-10"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-[#FF6B6B] hover:bg-[#ff5252]"
              >
                {loading ? 'در حال ارسال...' : 'ارسال کد بازیابی'}
              </Button>
            </div>

            <div className="text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 font-medium text-[#FF6B6B] hover:underline"
              >
                <ArrowRight className="w-4 h-4" />
                بازگشت به صفحه ورود
              </Link>
            </div>
          </form>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
            <div className="bg-white shadow-md rounded-lg p-6 space-y-4">
              <div>
                <Label htmlFor="resetCode">کد بازیابی</Label>
                <Input
                  id="resetCode"
                  name="resetCode"
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="کد 6 رقمی ارسال شده به ایمیل"
                  maxLength="6"
                />
                <p className="text-xs text-gray-500 mt-1">
                  کد بازیابی به ایمیل شما ارسال شده است
                </p>
              </div>

              <div>
                <Label htmlFor="newPassword">رمز عبور جدید</Label>
                <Input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="حداقل 6 کاراکتر"
                />
              </div>

              <div>
                <Label htmlFor="confirmPassword">تکرار رمز عبور جدید</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="تکرار رمز عبور"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF6B6B] hover:bg-[#ff5252]"
              >
                <Check className="w-4 h-4 ml-2" />
                {loading ? 'در حال تغییر رمز...' : 'تغییر رمز عبور'}
              </Button>
            </div>

            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm text-gray-600 hover:text-[#FF6B6B]"
              >
                ارسال مجدد کد
              </button>
              <div>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#FF6B6B] hover:underline"
                >
                  <ArrowRight className="w-4 h-4" />
                  بازگشت به صفحه ورود
                </Link>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
