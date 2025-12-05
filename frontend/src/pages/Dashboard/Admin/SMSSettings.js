import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { getSMSSettings, updateSMSSettings, testSMSSettings } from '../../../lib/api';
import { Save, Send, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

const SMSSettings = () => {
  const [settings, setSettings] = useState({
    sms_provider: 'kavenegar',
    kavenegar_api_key: '',
    kavenegar_sender_line: '',
    twilio_account_sid: '',
    twilio_auth_token: '',
    twilio_from_number: '',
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
    const provider = settings.sms_provider;
    
    // Validation based on provider
    if (provider === 'kavenegar') {
      if (!settings.kavenegar_api_key || !settings.kavenegar_sender_line) {
        toast.error('لطفا API Key و شماره خط ارسال کاوه‌نگار را وارد کنید');
        return;
      }
    } else if (provider === 'twilio') {
      if (!settings.twilio_account_sid || !settings.twilio_auth_token || !settings.twilio_from_number) {
        toast.error('لطفا تمام فیلدهای Twilio را وارد کنید');
        return;
      }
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

    const provider = settings.sms_provider;
    
    // Validation based on provider
    if (provider === 'kavenegar' && (!settings.kavenegar_api_key || !settings.kavenegar_sender_line)) {
      toast.error('لطفا ابتدا تنظیمات کاوه‌نگار را ذخیره کنید');
      return;
    }
    
    if (provider === 'twilio' && (!settings.twilio_account_sid || !settings.twilio_auth_token)) {
      toast.error('لطفا ابتدا تنظیمات Twilio را ذخیره کنید');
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
      toast.success(`پیامک تست از طریق ${provider === 'kavenegar' ? 'کاوه‌نگار' : 'Twilio'} با موفقیت ارسال شد!`);
      console.log('Test result:', response.data);
      fetchSettings();
    } catch (error) {
      setLastTestStatus('failed');
      console.error('Test failed:', error);
      const errorMessage = error.response?.data?.detail || 'خطا در ارسال پیامک تست';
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
          <h1 className="text-2xl font-bold">تنظیمات سرویس پیامک</h1>
          <p className="text-gray-600 mt-2">
            پیکربندی سرویس ارسال پیامک (کاوه‌نگار یا Twilio)
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl">
            
            {/* SMS Provider Selection */}
            <div className="mb-6 pb-6 border-b">
              <label className="block text-sm font-semibold mb-3">
                انتخاب سرویس پیامک *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setSettings({ ...settings, sms_provider: 'kavenegar' })}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    settings.sms_provider === 'kavenegar'
                      ? 'border-[#FF6B6B] bg-[#FF6B6B]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold text-lg mb-1">کاوه‌نگار</div>
                  <div className="text-xs text-gray-500">سرویس پیامک ایرانی</div>
                  {settings.sms_provider === 'kavenegar' && (
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-[#FF6B6B] text-white text-xs rounded">
                        ✓ انتخاب شده
                      </span>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => setSettings({ ...settings, sms_provider: 'twilio' })}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    settings.sms_provider === 'twilio'
                      ? 'border-[#FF6B6B] bg-[#FF6B6B]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold text-lg mb-1">Twilio</div>
                  <div className="text-xs text-gray-500">سرویس پیامک بین‌المللی</div>
                  {settings.sms_provider === 'twilio' && (
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-[#FF6B6B] text-white text-xs rounded">
                        ✓ انتخاب شده
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Information Alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                {settings.sms_provider === 'kavenegar' ? (
                  <>
                    <p className="font-semibold mb-1">نحوه دریافت اطلاعات کاوه‌نگار:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>به سایت <a href="https://kavenegar.com" target="_blank" rel="noopener noreferrer" className="underline">kavenegar.com</a> مراجعه کنید</li>
                      <li>حساب کاربری ایجاد کنید یا وارد شوید</li>
                      <li>از منوی "حساب من" گزینه "API Key" را انتخاب کنید</li>
                      <li>API Key و شماره خط ارسال خود را کپی کنید</li>
                    </ol>
                  </>
                ) : (
                  <>
                    <p className="font-semibold mb-1">نحوه دریافت اطلاعات Twilio:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>به سایت <a href="https://www.twilio.com" target="_blank" rel="noopener noreferrer" className="underline">twilio.com</a> مراجعه کنید</li>
                      <li>حساب کاربری ایجاد کنید (Trial رایگان دارد)</li>
                      <li>از Dashboard، Account SID و Auth Token را کپی کنید</li>
                      <li>یک شماره تلفن دریافت کنید (Phone Number)</li>
                    </ol>
                  </>
                )}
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

              {/* KaveNegar Settings */}
              {settings.sms_provider === 'kavenegar' && (
                <>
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
                      API Key شما به صورت امن ذخیره می‌شود
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      شماره خط ارسال *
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
                </>
              )}

              {/* Twilio Settings */}
              {settings.sms_provider === 'twilio' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Twilio Account SID *
                    </label>
                    <Input
                      type="text"
                      value={settings.twilio_account_sid || ''}
                      onChange={(e) => setSettings({ ...settings, twilio_account_sid: e.target.value })}
                      placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      className="font-mono"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Account SID از Dashboard Twilio
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Twilio Auth Token *
                    </label>
                    <Input
                      type="password"
                      value={settings.twilio_auth_token || ''}
                      onChange={(e) => setSettings({ ...settings, twilio_auth_token: e.target.value })}
                      placeholder="Auth Token خود را وارد کنید"
                      className="font-mono"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Auth Token به صورت امن ذخیره می‌شود
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      شماره تلفن Twilio *
                    </label>
                    <Input
                      type="text"
                      value={settings.twilio_from_number || ''}
                      onChange={(e) => setSettings({ ...settings, twilio_from_number: e.target.value })}
                      placeholder="+1234567890"
                      dir="ltr"
                      className="font-mono"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      شماره تلفنی که از Twilio دریافت کرده‌اید
                    </p>
                  </div>
                </>
              )}

              {/* Test Phone Number */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  شماره تلفن برای تست
                </label>
                <Input
                  type="text"
                  value={settings.test_phone_number || ''}
                  onChange={(e) => setSettings({ ...settings, test_phone_number: e.target.value })}
                  placeholder={settings.sms_provider === 'kavenegar' ? '09121234567' : '+989121234567'}
                  dir="ltr"
                  className="font-mono"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {settings.sms_provider === 'kavenegar' 
                    ? 'شماره موبایل ایران برای تست (09xxxxxxxxx)'
                    : 'شماره با کد کشور برای تست (+989xxxxxxxxx)'
                  }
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
                  {settings.sms_provider === 'kavenegar' ? (
                    <>
                      <li>API Key را به هیچ کس ندهید</li>
                      <li>قبل از فعال کردن سرویس، حتماً اتصال را تست کنید</li>
                      <li>شماره خط ارسال باید از پنل کاوه‌نگار دریافت شده باشد</li>
                      <li>هزینه هر پیامک بسته به تعرفه شما محاسبه می‌شود</li>
                    </>
                  ) : (
                    <>
                      <li>Auth Token را به هیچ کس ندهید</li>
                      <li>قبل از فعال کردن سرویس، حتماً اتصال را تست کنید</li>
                      <li>اکانت Trial رایگان است اما محدودیت دارد</li>
                      <li>برای استفاده تجاری، باید اکانت را Upgrade کنید</li>
                      <li>شماره تلفن باید با کد کشور (+98 برای ایران) باشد</li>
                    </>
                  )}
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
