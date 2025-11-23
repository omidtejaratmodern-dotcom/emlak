import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getSMSSettings, updateSMSSettings, testSMSSettings } from '../../../lib/api';
import { Save, Send, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

const SMSSettings = () => {
  const [settings, setSettings] = useState({
    kavenegar_api_key: '',
    kavenegar_sender_line: '',
    test_phone_number: '',
    sms_enabled: false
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
      const response = await getSMSSettings();
      setSettings(response.data);
      setLastTestStatus(response.data.last_test_status);
    } catch (error) {
      console.error('Failed to fetch SMS settings:', error);
      toast.error('خطا در دریافت تنظیمات');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings.kavenegar_api_key || !settings.kavenegar_sender_line) {
      toast.error('لطفا API Key و شماره خط ارسال را وارد کنید');
      return;
    }

    setSaving(true);
    try {
      await updateSMSSettings(settings);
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
    if (!settings.test_phone_number) {
      toast.error('لطفا شماره تلفن برای تست را وارد کنید');
      return;
    }

    if (!settings.kavenegar_api_key || !settings.kavenegar_sender_line) {
      toast.error('لطفا ابتدا تنظیمات را ذخیره کنید');
      return;
    }

    // Always save settings before testing to ensure test_phone_number is saved
    setSaving(true);
    try {
      await updateSMSSettings(settings);
      toast.success('تنظیمات ذخیره شد، در حال ارسال پیامک تست...');
    } catch (error) {
      setSaving(false);
      toast.error('خطا در ذخیره تنظیمات');
      return;
    }
    setSaving(false);

    setTesting(true);
    try {
      const response = await testSMSSettings();
      setLastTestStatus('success');
      toast.success('پیامک تست با موفقیت ارسال شد!');
      console.log('Test result:', response.data);
      fetchSettings(); // Refresh to get updated last_test_status
    } catch (error) {
      setLastTestStatus('failed');
      console.error('Test failed:', error);
      const errorMessage = error.response?.data?.detail || 'خطا در ارسال پیامک تست';
      toast.error(errorMessage);
      fetchSettings(); // Refresh to get updated last_test_status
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
          <h1 className="text-2xl font-bold">تنظیمات سرویس پیامک (کاوه‌نگار)</h1>
          <p className="text-gray-600 mt-2">
            پیکربندی سرویس ارسال پیامک برای اعلان‌های املاک
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            {/* Information Alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">نحوه دریافت API Key:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>به سایت <a href="https://kavenegar.com" target="_blank" rel="noopener noreferrer" className="underline">kavenegar.com</a> مراجعه کنید</li>
                  <li>حساب کاربری ایجاد کنید یا وارد شوید</li>
                  <li>از منوی "حساب من" گزینه "API Key" را انتخاب کنید</li>
                  <li>API Key خود را کپی کرده و در اینجا وارد کنید</li>
                </ol>
              </div>
            </div>

            <div className="space-y-6">
              {/* Enable/Disable SMS */}
              <div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="sms_enabled"
                    checked={settings.sms_enabled}
                    onChange={(e) => setSettings({ ...settings, sms_enabled: e.target.checked })}
                    className="w-4 h-4 text-[#FF6B6B] rounded focus:ring-[#FF6B6B]"
                  />
                  <label htmlFor="sms_enabled" className="text-sm font-semibold">
                    فعال‌سازی سرویس پیامک
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1 mr-7">
                  با فعال کردن این گزینه، پیامک‌های اعلان برای کاربران ارسال می‌شود
                </p>
              </div>

              {/* API Key */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  API Key کاوه‌نگار *
                </label>
                <Input
                  type="text"
                  value={settings.kavenegar_api_key || ''}
                  onChange={(e) => setSettings({ ...settings, kavenegar_api_key: e.target.value })}
                  placeholder="API Key خود را وارد کنید"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  API Key شما به صورت امن ذخیره می‌شود و در نمایش‌های بعدی پنهان خواهد بود
                </p>
              </div>

              {/* Sender Line */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  شماره خط ارسال (Sender Line) *
                </label>
                <Input
                  type="text"
                  value={settings.kavenegar_sender_line || ''}
                  onChange={(e) => setSettings({ ...settings, kavenegar_sender_line: e.target.value })}
                  placeholder="مثال: 10004346"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  شماره خطی که پیامک‌ها از آن ارسال می‌شوند
                </p>
              </div>

              {/* Test Phone Number */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  شماره تلفن برای تست
                </label>
                <Input
                  type="text"
                  value={settings.test_phone_number || ''}
                  onChange={(e) => setSettings({ ...settings, test_phone_number: e.target.value })}
                  placeholder="مثال: 09121234567"
                  dir="ltr"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  برای تست اتصال، یک پیامک آزمایشی به این شماره ارسال می‌شود
                </p>
              </div>

              {/* Test Status */}
              {renderTestStatus()}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={handleSave}
                  disabled={saving || !settings.kavenegar_api_key || !settings.kavenegar_sender_line}
                  className="bg-[#FF6B6B] hover:bg-[#ff5252]"
                >
                  <Save className="w-4 h-4 ml-2" />
                  {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                </Button>

                <Button
                  onClick={handleTest}
                  disabled={testing || !settings.test_phone_number}
                  variant="outline"
                  className="border-[#FF6B6B] text-[#FF6B6B] hover:bg-[#FF6B6B] hover:text-white"
                >
                  <Send className="w-4 h-4 ml-2" />
                  {testing ? 'در حال ارسال...' : 'ارسال پیامک تست'}
                </Button>
              </div>

              {/* Help Text */}
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                <p className="font-semibold mb-2">⚠️ نکات مهم:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>API Key را به هیچ کس ندهید</li>
                  <li>قبل از فعال کردن سرویس، حتماً اتصال را تست کنید</li>
                  <li>شماره خط ارسال باید از پنل کاوه‌نگار دریافت شده باشد</li>
                  <li>هزینه هر پیامک بسته به تعرفه شما محاسبه می‌شود</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SMSSettings;
