import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { 
  getAllUsersAdmin, 
  createUserAdmin, 
  updateUserAdmin, 
  toggleUserStatus, 
  deleteUserAdmin,
  resetUserPassword 
} from '../../../lib/api';
import { User, Trash2, Edit, X, Save, Plus, Key, UserCheck, UserX } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showPasswordReset, setShowPasswordReset] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    search: ''
  });
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    phone: '',
    whatsapp_phone: '',
    role: 'user',
    language: 'fa'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const params = {};
      if (filters.role && filters.role !== 'all') params.role = filters.role;
      if (filters.search) params.search = filters.search;
      
      const response = await getAllUsersAdmin(params);
      setUsers(response.data.users);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('خطا در دریافت کاربران');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    fetchUsers();
  };

  const resetFilters = () => {
    setFilters({ role: '', search: '' });
    setTimeout(() => fetchUsers(), 100);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      full_name: '',
      phone: '',
      whatsapp_phone: '',
      role: 'user',
      language: 'fa'
    });
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '', // Don't show password
      full_name: user.full_name || '',
      phone: user.phone || '',
      whatsapp_phone: user.whatsapp_phone || '',
      role: user.role,
      language: user.language
    });
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!formData.username || !formData.email) {
      toast.error('نام کاربری و ایمیل الزامی است');
      return;
    }

    if (!editingUser && !formData.password) {
      toast.error('رمز عبور برای کاربر جدید الزامی است');
      return;
    }

    try {
      if (editingUser) {
        // Update - don't send password
        const { password, ...updateData } = formData;
        await updateUserAdmin(editingUser.id, updateData);
        toast.success('کاربر با موفقیت ویرایش شد');
      } else {
        // Create
        await createUserAdmin(formData);
        toast.success('کاربر با موفقیت اضافه شد');
      }
      
      setShowForm(false);
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Failed to save user:', error);
      toast.error(error.response?.data?.detail || 'خطا در ذخیره کاربر');
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await toggleUserStatus(userId, !currentStatus);
      toast.success(`کاربر ${!currentStatus ? 'فعال' : 'غیرفعال'} شد`);
      fetchUsers();
    } catch (error) {
      console.error('Failed to toggle status:', error);
      toast.error(error.response?.data?.detail || 'خطا در تغییر وضعیت');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('آیا از حذف این کاربر مطمئن هستید؟ این عملیات غیرقابل بازگشت است.')) {
      return;
    }

    try {
      await deleteUserAdmin(userId);
      toast.success('کاربر حذف شد');
      fetchUsers();
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error(error.response?.data?.detail || 'خطا در حذف کاربر');
    }
  };

  const handleResetPassword = async (userId) => {
    if (!newPassword || newPassword.length < 6) {
      toast.error('رمز عبور باید حداقل 6 کاراکتر باشد');
      return;
    }

    try {
      await resetUserPassword(userId, newPassword);
      toast.success('رمز عبور با موفقیت تغییر کرد');
      setShowPasswordReset(null);
      setNewPassword('');
    } catch (error) {
      console.error('Failed to reset password:', error);
      toast.error('خطا در تغییر رمز عبور');
    }
  };

  const getRoleBadge = (role) => {
    const configs = {
      admin: { label: 'مدیر', color: 'bg-red-100 text-red-800' },
      agent: { label: 'مشاور', color: 'bg-blue-100 text-blue-800' },
      agency: { label: 'آژانس', color: 'bg-purple-100 text-purple-800' },
      user: { label: 'کاربر', color: 'bg-gray-100 text-gray-800' }
    };
    const config = configs[role] || configs.user;
    return <span className={`text-xs px-2 py-1 rounded ${config.color}`}>{config.label}</span>;
  };

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
            <p className="text-gray-600 mt-2">مشاهده، ویرایش و مدیریت همه کاربران</p>
          </div>
          {!showForm && (
            <Button
              onClick={handleAdd}
              className="bg-[#FF6B6B] hover:bg-[#ff5252]"
            >
              <Plus className="w-4 h-4 ml-2" />
              افزودن کاربر
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="جستجو (نام، ایمیل، نام کاربری)..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
            <Select value={filters.role} onValueChange={(val) => setFilters({ ...filters, role: val })}>
              <SelectTrigger>
                <SelectValue placeholder="نقش" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="admin">مدیر</SelectItem>
                <SelectItem value="agent">مشاور</SelectItem>
                <SelectItem value="agency">آژانس</SelectItem>
                <SelectItem value="user">کاربر</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button onClick={applyFilters} className="flex-1 bg-[#FF6B6B] hover:bg-[#ff5252]">
                اعمال
              </Button>
              <Button onClick={resetFilters} variant="outline" className="flex-1">
                پاک کردن
              </Button>
            </div>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">
              {editingUser ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">نام کاربری *</label>
                <Input
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingUser}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">ایمیل *</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            {!editingUser && (
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">رمز عبور *</label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="حداقل 6 کاراکتر"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">نام کامل</label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">تلفن</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">واتساپ</label>
                <Input
                  value={formData.whatsapp_phone}
                  onChange={(e) => setFormData({ ...formData, whatsapp_phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">نقش</label>
                <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">کاربر</SelectItem>
                    <SelectItem value="agent">مشاور</SelectItem>
                    <SelectItem value="agency">آژانس</SelectItem>
                    <SelectItem value="admin">مدیر</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button onClick={handleSubmit} className="bg-[#FF6B6B] hover:bg-[#ff5252]">
                <Save className="w-4 h-4 ml-2" />
                {editingUser ? 'ذخیره تغییرات' : 'افزودن کاربر'}
              </Button>
              <Button
                onClick={() => {
                  setShowForm(false);
                  setEditingUser(null);
                }}
                variant="outline"
              >
                <X className="w-4 h-4 ml-2" />
                انصراف
              </Button>
            </div>
          </div>
        )}

        {/* Users List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : users.length > 0 ? (
          <div>
            <div className="mb-4 text-sm text-gray-600">مجموع: {total} کاربر</div>
            <div className="space-y-3">
              {users.map((user) => (
                <div key={user.id} className="bg-white rounded-lg shadow-md p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <User className="w-5 h-5 text-gray-600" />
                        <span className="font-semibold">{user.full_name || user.username}</span>
                        {getRoleBadge(user.role)}
                        {!user.is_active && (
                          <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-800">
                            غیرفعال
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>📧 {user.email}</div>
                        {user.phone && <div>📱 {user.phone}</div>}
                        {user.whatsapp_phone && <div>💬 {user.whatsapp_phone}</div>}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(user)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowPasswordReset(user.id)}
                        title="تغییر رمز عبور"
                      >
                        <Key className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleStatus(user.id, user.is_active)}
                        className={user.is_active ? 'text-orange-600' : 'text-green-600'}
                      >
                        {user.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(user.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Password Reset Modal */}
                  {showPasswordReset === user.id && (
                    <div className="mt-4 pt-4 border-t">
                      <label className="block text-sm font-semibold mb-2">رمز عبور جدید</label>
                      <div className="flex gap-2">
                        <Input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="حداقل 6 کاراکتر"
                          className="flex-1"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleResetPassword(user.id)}
                          className="bg-[#FF6B6B] hover:bg-[#ff5252]"
                        >
                          تغییر
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowPasswordReset(null);
                            setNewPassword('');
                          }}
                        >
                          انصراف
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <User className="w-24 h-24 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">هیچ کاربری یافت نشد</h3>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllUsers;
