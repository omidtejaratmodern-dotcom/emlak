import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getEmailSettings, updateEmailSettings, testEmailSettings } from '../../../lib/api';
import { Save, Send, CheckCircle, XCircle, AlertCircle, Mail } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

const EmailSettings = () => {
  const [settings, setSettings] = useState({
    email_enabled: false,
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_from_email: '',
    smtp_from_name: 'Emlak Alphabet',
    use_tls: true,
    test_email: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [lastTestStatus, setLastTestStatus] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await getEmailSettings();
      setSettings(response.data);
      setLastTestStatus(response.data.last_test_status);
    } catch (error) {
      console.error('Failed to fetch email settings:', error);
      toast.error('خطا در دریافت تنظیمات');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings.smtp_host || !settings.smtp_username || !settings.smtp_password) {
      toast.error('لطفا تمام فیلدهای ضروری را وارد کنید');
      return;
    }

    setSaving(true);
    try {
      await updateEmailSettings(settings);
      toast.success('تنظیمات با موفقیت ذخیره شد');
      fetchSettings();
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('خطا در ذخیره تنظیمات');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!settings.test_email) {
      toast.error('لطفا ایمیل برای تست را وارد کنید');
      return;
    }

    if (!settings.smtp_host || !settings.smtp_username || !settings.smtp_password) {
      toast.error('لطفا ابتدا تنظیمات را ذخیره کنید');
      return;
    }

    // Save settings first
    setSaving(true);
    try {
      await updateEmailSettings(settings);
      toast.success('تنظیمات ذخیره شد، در حال ارسال ایمیل تست...');
    } catch (error) {
      setSaving(false);
      toast.error('خطا در ذخیره تنظیمات');
      return;
    }
    setSaving(false);

    setTesting(true);
    try {
      const response = await testEmailSettings();
      setLastTestStatus('success');
      toast.success('ایمیل تست با موفقیت ارسال شد! لطفاً صندوق ورودی خود را بررسی کنید.');
      console.log('Test result:', response.data);
      fetchSettings();
    } catch (error) {
      setLastTestStatus('failed');
      console.error('Test failed:', error);
      const errorMessage = error.response?.data?.detail || 'خطا در ارسال ایمیل تست';
      toast.error(errorMessage);
      fetchSettings();
    } finally {
      setTesting(false);
    }
  };

  const renderTestStatus = () => {
    if (!lastTestStatus) return null;

    if (lastTestStatus === 'success') {
      return (
        <div className="flex items-center gap-2 text-green-600 text-sm mt-2">
          <CheckCircle className="w-4 h-4" />
          <span>آخرین تست موفق بود</span>
        </div>
      );
    }

    if (lastTestStatus.startsWith('failed')) {
      return (
        <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
          <XCircle className="w-4 h-4" />
          <span>آخرین تست ناموفق بود</span>
        </div>
      );
    }

    return null;
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">تنظیمات ایمیل و SMTP</h1>
          <p className="text-gray-600 mt-2">
            پیکربندی سرویس ارسال ایمیل (برای بازیابی رمز عبور و اعلان‌ها)
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl">
            
            {/* Information Alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-2">راهنمای تنظیمات SMTP:</p>
                
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold">Gmail:</p>
                    <ul className="list-disc list-inside mr-4 space-y-1">
                      <li>SMTP Host: smtp.gmail.com</li>
                      <li>Port: 587 (TLS) یا 465 (SSL)</li>
                      <li>نیاز به App Password دارید (نه رمز عبور اصلی)</li>
                      <li>راهنما: <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noopener noreferrer" className="underline">ایجاد App Password</a></li>
                    </ul>
                  </div>
                  
                  <div>
                    <p className="font-semibold">Microsoft 365 / Outlook:</p>
                    <ul className="list-disc list-inside mr-4 space-y-1">
                      <li>SMTP Host: smtp.office365.com</li>
                      <li>Port: 587</li>
                      <li>از رمز عبور اصلی استفاده کنید</li>
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold">Yahoo Mail:</p>
                    <ul className="list-disc list-inside mr-4 space-y-1">
                      <li>SMTP Host: smtp.mail.yahoo.com</li>
                      <li>Port: 587 یا 465</li>
                      <li>نیاز به App Password دارید</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Enable/Disable Email */}
              <div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="email_enabled"
                    checked={settings.email_enabled}
                    onChange={(e) => setSettings({ ...settings, email_enabled: e.target.checked })}
                    className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                  />
                  <label htmlFor="email_enabled" className="text-sm font-semibold">
                    فعال‌سازی سرویس ایمیل
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1 mr-7">
                  با فعال کردن این گزینه، ایمیل‌های بازیابی رمز و اعلان‌ها ارسال می‌شوند
                </p>
              </div>

              {/* SMTP Host */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  SMTP Host *
                </label>
                <Input
                  type="text"
                  value={settings.smtp_host || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                  placeholder="مثال: smtp.gmail.com"
                  className="font-mono"
                  dir="ltr"
                />
                <p className="text-xs text-gray-500 mt-1">
                  آدرس سرور SMTP ارائه‌دهنده ایمیل شما
                </p>
              </div>

              {/* SMTP Port */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  SMTP Port *
                </label>
                <Input
                  type="number"
                  value={settings.smtp_port || 587}
                  onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) })}
                  placeholder="587"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  معمولاً 587 (TLS) یا 465 (SSL)
                </p>
              </div>

              {/* Use TLS */}
              <div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="use_tls"
                    checked={settings.use_tls}
                    onChange={(e) => setSettings({ ...settings, use_tls: e.target.checked })}
                    className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                  />
                  <label htmlFor="use_tls" className="text-sm font-semibold">
                    استفاده از TLS (توصیه می‌شود)
                  </label>
                </div>
              </div>

              {/* SMTP Username */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  نام کاربری SMTP (ایمیل) *
                </label>
                <Input
                  type="email"
                  value={settings.smtp_username || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_username: e.target.value })}
                  placeholder="your-email@gmail.com"
                  className="font-mono"
                  dir="ltr"
                />
                <p className="text-xs text-gray-500 mt-1">
                  آدرس ایمیلی که برای ارسال استفاده می‌شود
                </p>
              </div>

              {/* SMTP Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  رمز عبور SMTP *
                </label>
                <Input
                  type="password"
                  value={settings.smtp_password || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                  placeholder="رمز عبور یا App Password"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  برای Gmail از App Password استفاده کنید (نه رمز اصلی)
                </p>
              </div>

              {/* From Email */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  ایمیل فرستنده (اختیاری)
                </label>
                <Input
                  type="email"
                  value={settings.smtp_from_email || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_from_email: e.target.value })}
                  placeholder="noreply@yourdomain.com"
                  className="font-mono"
                  dir="ltr"
                />
                <p className="text-xs text-gray-500 mt-1">
                  اگر خالی باشد، از SMTP Username استفاده می‌شود
                </p>
              </div>

              {/* From Name */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  نام فرستنده
                </label>
                <Input
                  type="text"
                  value={settings.smtp_from_name || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value })}
                  placeholder="Emlak Alphabet"
                />
                <p className="text-xs text-gray-500 mt-1">
                  نامی که در ایمیل‌ها به عنوان فرستنده نمایش داده می‌شود
                </p>
              </div>

              {/* Test Email */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  ایمیل برای تست
                </label>
                <Input
                  type="email"
                  value={settings.test_email || ''}
                  onChange={(e) => setSettings({ ...settings, test_email: e.target.value })}
                  placeholder="test@example.com"
                  className="font-mono"
                  dir="ltr"
                />
                <p className="text-xs text-gray-500 mt-1">
                  ایمیل تست به این آدرس ارسال می‌شود
                </p>
              </div>

              {/* Test Status */}
              {renderTestStatus()}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#FF6B6B] hover:bg-[#ff5252]"
                >
                  <Save className="w-4 h-4 ml-2" />
                  {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                </Button>

                <Button
                  onClick={handleTest}
                  disabled={testing || !settings.test_email}
                  variant="outline"
                  className="border-[#FF6B6B] text-[#FF6B6B] hover:bg-[#FF6B6B] hover:text-white"
                >
                  <Send className="w-4 h-4 ml-2" />
                  {testing ? 'در حال ارسال...' : 'ارسال ایمیل تست'}
                </Button>
              </div>

              {/* Help Text */}
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                <p className="font-semibold mb-2">⚠️ نکات مهم:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>رمز عبور SMTP را به هیچ کس ندهید</li>
                  <li>قبل از فعال کردن سرویس، حتماً اتصال را تست کنید</li>
                  <li>برای Gmail حتماً از App Password استفاده کنید</li>
                  <li>اگر ایمیل تست دریافت نشد، Spam/Junk را بررسی کنید</li>
                  <li>برخی سرورها ممکن است محدودیت تعداد ایمیل داشته باشند</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EmailSettings;
