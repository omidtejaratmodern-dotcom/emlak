import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const MapSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    default_map: 'openstreetmap',
    neshan_enabled: false,
    neshan_api_key: '',
    default_center_lat: 35.6892,
    default_center_lng: 51.3890,
    default_zoom: 13
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/map-settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      toast.error('خطا در دریافت تنظیمات');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/admin/map-settings`, settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تنظیمات با موفقیت ذخیره شد');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('خطا در ذخیره تنظیمات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">تنظیمات نقشه</h1>
          <p className="text-slate-600 mt-2">مدیریت نقشه‌های نمایشی و API های مرتبط</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          {/* نقشه پیش‌فرض */}
          <div>
            <Label htmlFor="default_map">نقشه پیش‌فرض</Label>
            <Select
              value={settings.default_map}
              onValueChange={(val) => setSettings({ ...settings, default_map: val })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openstreetmap">OpenStreetMap (رایگان)</SelectItem>
                <SelectItem value="neshan">نقشه نشان</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500 mt-1">
              OpenStreetMap همیشه فعال است و نیازی به API key ندارد
            </p>
          </div>

          {/* فعال/غیرفعال کردن نقشه نشان */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">نقشه نشان</h3>
                <p className="text-sm text-slate-600">
                  برای استفاده از نقشه نشان، API key خود را وارد کنید
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.neshan_enabled}
                  onChange={(e) => setSettings({ ...settings, neshan_enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF6B6B]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF6B6B]"></div>
              </label>
            </div>

            {settings.neshan_enabled && (
              <div className="space-y-4 bg-slate-50 p-4 rounded-lg">
                <div>
                  <Label htmlFor="neshan_api_key">API Key نقشه نشان</Label>
                  <Input
                    id="neshan_api_key"
                    type="password"
                    value={settings.neshan_api_key || ''}
                    onChange={(e) => setSettings({ ...settings, neshan_api_key: e.target.value })}
                    placeholder="web.xxxxxxxxxxxxxxxxxxxxxxxx"
                    className="mt-1"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    برای دریافت API key به{' '}
                    <a
                      href="https://platform.neshan.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF6B6B] hover:underline"
                    >
                      پلتفرم نقشه نشان
                    </a>{' '}
                    مراجعه کنید
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* تنظیمات پیش‌فرض نقشه */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">تنظیمات پیش‌فرض</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="default_center_lat">عرض جغرافیایی مرکز</Label>
                <Input
                  id="default_center_lat"
                  type="number"
                  step="any"
                  value={settings.default_center_lat}
                  onChange={(e) => setSettings({ ...settings, default_center_lat: parseFloat(e.target.value) })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="default_center_lng">طول جغرافیایی مرکز</Label>
                <Input
                  id="default_center_lng"
                  type="number"
                  step="any"
                  value={settings.default_center_lng}
                  onChange={(e) => setSettings({ ...settings, default_center_lng: parseFloat(e.target.value) })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="default_zoom">Zoom پیش‌فرض</Label>
                <Input
                  id="default_zoom"
                  type="number"
                  min="1"
                  max="18"
                  value={settings.default_zoom}
                  onChange={(e) => setSettings({ ...settings, default_zoom: parseInt(e.target.value) })}
                  className="mt-1"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              این تنظیمات برای موقعیت اولیه نقشه در صفحه افزودن ملک استفاده می‌شود
            </p>
          </div>

          {/* دکمه ذخیره */}
          <div className="border-t pt-6">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#FF6B6B] hover:bg-[#ff5252]"
            >
              {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
            </Button>
          </div>
        </div>

        {/* راهنما */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">📌 نکات مهم:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• OpenStreetMap همیشه در دسترس است و نیازی به تنظیمات ندارد</li>
            <li>• برای استفاده از نقشه نشان، ابتدا باید API key دریافت کنید</li>
            <li>• نقشه نشان برای کاربران ایرانی بهینه‌تر است</li>
            <li>• تنظیمات پیش‌فرض برای تمام کاربران اعمال می‌شود</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MapSettings;
