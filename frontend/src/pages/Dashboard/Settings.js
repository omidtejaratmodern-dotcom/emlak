import React, { useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Lock } from 'lucide-react';

const Settings = () => {
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement password change
    if (formData.new_password !== formData.confirm_password) {
      alert('رمز عبور جدید و تکرار آن مطابقت ندارند');
      return;
    }
    console.log('Change password');
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">تغییر رمز عبور</h1>

        <div className="bg-white rounded-lg shadow-md p-6 max-w-xl">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b">
            <div className="w-12 h-12 bg-[#FF6B6B]/10 rounded-lg flex items-center justify-center">
              <Lock className="w-6 h-6 text-[#FF6B6B]" />
            </div>
            <div>
              <h2 className="font-semibold">امنیت حساب کاربری</h2>
              <p className="text-sm text-slate-600">رمز عبور خود را تغییر دهید</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="current_password">رمز عبور فعلی</Label>
              <Input
                id="current_password"
                type="password"
                value={formData.current_password}
                onChange={(e) => setFormData({ ...formData, current_password: e.target.value })}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="new_password">رمز عبور جدید</Label>
              <Input
                id="new_password"
                type="password"
                value={formData.new_password}
                onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="confirm_password">تکرار رمز عبور جدید</Label>
              <Input
                id="confirm_password"
                type="password"
                value={formData.confirm_password}
                onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                required
                className="mt-1"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#ff5252]">
                تغییر رمز عبور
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

export default Settings;
