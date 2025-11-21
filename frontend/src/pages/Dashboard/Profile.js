import React, { useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { User } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    whatsapp_phone: user?.whatsapp_phone || '',
    username: user?.username || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement profile update
    console.log('Update profile:', formData);
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">پروفایل کاربری</h1>

        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b">
            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-slate-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user?.full_name || user?.username}</h2>
              <p className="text-slate-600">{user?.role === 'agent' ? 'مشاور املاک' : 'کاربر'}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="full_name">نام کامل</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="username">نام کاربری</Label>
                <Input
                  id="username"
                  value={formData.username}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phone">تلفن</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1"
                  placeholder="09121234567"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="whatsapp_phone">شماره واتساپ (اختیاری)</Label>
              <Input
                id="whatsapp_phone"
                value={formData.whatsapp_phone}
                onChange={(e) => setFormData({ ...formData, whatsapp_phone: e.target.value })}
                className="mt-1"
                placeholder="+989121234567 یا 09121234567"
                dir="ltr"
              />
              <p className="text-xs text-gray-500 mt-1">
                این شماره برای ارسال اعلان‌های واتساپ استفاده می‌شود
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#ff5252]">
                ذخیره تغییرات
              </Button>
              <Button type="button" variant="outline">
                لغو
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
