import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/Layout/DashboardLayout';
import { 
  getSearchFields, 
  createSearchField, 
  updateSearchField, 
  deleteSearchField,
  reorderSearchFields 
} from '../../../lib/api';
import { Plus, Edit, Trash2, GripVertical, Save, X } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { toast } from 'sonner';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Field Item Component
function SortableFieldItem({ field, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg shadow-md p-4 mb-3 flex items-center gap-4"
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="flex-1">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="font-semibold text-lg">{field.name_fa}</h3>
          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {field.name_en}
          </span>
          <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            {field.field_type}
          </span>
          <span className="text-xs text-purple-700 bg-purple-100 px-2 py-1 rounded">
            {field.use_in === 'both' ? '🔍📝 جستجو و فرم' : 
             field.use_in === 'search' ? '🔍 فقط جستجو' : 
             '📝 فقط فرم'}
          </span>
          <span className={`text-xs px-2 py-1 rounded ${
            field.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {field.is_active ? 'فعال' : 'غیرفعال'}
          </span>
        </div>
        {field.options && field.options.length > 0 && (
          <div className="mt-2 text-sm text-gray-600">
            گزینه‌ها: {field.options.map(opt => opt.label).join(', ')}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(field)}
          className="text-blue-600 hover:text-blue-700"
        >
          <Edit className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(field.id)}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

const SearchFields = () => {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingField, setEditingField] = useState(null);
  
  const [formData, setFormData] = useState({
    name_fa: '',
    name_en: '',
    field_type: 'text',
    is_active: true,
    use_in: 'both',
    options: []
  });
  
  const [optionInput, setOptionInput] = useState({ label: '', value: '' });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      const response = await getSearchFields();
      setFields(response.data);
    } catch (error) {
      console.error('Failed to fetch fields:', error);
      toast.error('خطا در دریافت فیلدها');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      
      const newFields = arrayMove(fields, oldIndex, newIndex);
      setFields(newFields);

      try {
        await reorderSearchFields(newFields.map(f => f.id));
        toast.success('ترتیب فیلدها ذخیره شد');
      } catch (error) {
        console.error('Failed to reorder:', error);
        toast.error('خطا در ذخیره ترتیب');
        fetchFields(); // Reload original order
      }
    }
  };

  const handleAddOption = () => {
    if (!optionInput.label || !optionInput.value) {
      toast.error('لطفا برچسب و مقدار را وارد کنید');
      return;
    }
    
    setFormData({
      ...formData,
      options: [...formData.options, { ...optionInput }]
    });
    setOptionInput({ label: '', value: '' });
  };

  const handleRemoveOption = (index) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async () => {
    if (!formData.name_fa || !formData.name_en) {
      toast.error('لطفا نام فارسی و انگلیسی را وارد کنید');
      return;
    }

    if (formData.field_type === 'select' && formData.options.length === 0) {
      toast.error('برای فیلد انتخابی باید حداقل یک گزینه تعریف کنید');
      return;
    }

    try {
      if (editingField) {
        await updateSearchField(editingField.id, formData);
        toast.success('فیلد با موفقیت ویرایش شد');
      } else {
        await createSearchField(formData);
        toast.success('فیلد با موفقیت اضافه شد');
      }
      
      setShowForm(false);
      setEditingField(null);
      resetForm();
      fetchFields();
    } catch (error) {
      console.error('Failed to save field:', error);
      toast.error(error.response?.data?.detail || 'خطا در ذخیره فیلد');
    }
  };

  const handleEdit = (field) => {
    setEditingField(field);
    setFormData({
      name_fa: field.name_fa,
      name_en: field.name_en,
      field_type: field.field_type,
      is_active: field.is_active,
      options: field.options || [],
      order: field.order
    });
    setShowForm(true);
  };

  const handleDelete = async (fieldId) => {
    if (!window.confirm('آیا از حذف این فیلد مطمئن هستید؟')) {
      return;
    }

    try {
      await deleteSearchField(fieldId);
      toast.success('فیلد با موفقیت حذف شد');
      fetchFields();
    } catch (error) {
      console.error('Failed to delete field:', error);
      toast.error('خطا در حذف فیلد');
    }
  };

  const resetForm = () => {
    setFormData({
      name_fa: '',
      name_en: '',
      field_type: 'text',
      is_active: true,
      use_in: 'both',
      options: []
    });
    setOptionInput({ label: '', value: '' });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingField(null);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">مدیریت فیلدهای جستجو</h1>
          {!showForm && (
            <Button
              onClick={() => setShowForm(true)}
              className="bg-[#FF6B6B] hover:bg-[#ff5252]"
            >
              <Plus className="w-4 h-4 ml-2" />
              افزودن فیلد جدید
            </Button>
          )}
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">
              {editingField ? 'ویرایش فیلد' : 'افزودن فیلد جدید'}
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">نام فارسی *</label>
                <Input
                  placeholder="مثال: حیاط دارد"
                  value={formData.name_fa}
                  onChange={(e) => setFormData({ ...formData, name_fa: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2">نام انگلیسی (Key) *</label>
                <Input
                  placeholder="مثال: has_yard"
                  value={formData.name_en}
                  onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-2">نوع فیلد *</label>
                <Select 
                  value={formData.field_type} 
                  onValueChange={(val) => setFormData({ ...formData, field_type: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">متن (Text)</SelectItem>
                    <SelectItem value="number">عدد (Number)</SelectItem>
                    <SelectItem value="select">انتخابی (Select)</SelectItem>
                    <SelectItem value="checkbox">چک‌باکس (Checkbox)</SelectItem>
                    <SelectItem value="range">محدوده (Range)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">استفاده در</label>
                <Select 
                  value={formData.use_in} 
                  onValueChange={(val) => setFormData({ ...formData, use_in: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="both">جستجو و فرم (هر دو)</SelectItem>
                    <SelectItem value="search">فقط جستجو</SelectItem>
                    <SelectItem value="form">فقط فرم افزودن ملک</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">وضعیت</label>
                <Select 
                  value={formData.is_active ? 'true' : 'false'} 
                  onValueChange={(val) => setFormData({ ...formData, is_active: val === 'true' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">فعال</SelectItem>
                    <SelectItem value="false">غیرفعال</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.field_type === 'select' && (
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">گزینه‌های فیلد انتخابی</label>
                
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="برچسب (مثال: آپارتمان)"
                    value={optionInput.label}
                    onChange={(e) => setOptionInput({ ...optionInput, label: e.target.value })}
                    className="flex-1"
                  />
                  <Input
                    placeholder="مقدار (مثال: apartment)"
                    value={optionInput.value}
                    onChange={(e) => setOptionInput({ ...optionInput, value: e.target.value })}
                    className="flex-1"
                  />
                  <Button onClick={handleAddOption} type="button">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {formData.options.length > 0 && (
                  <div className="space-y-2">
                    {formData.options.map((option, index) => (
                      <div key={index} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                        <span className="flex-1">{option.label} ({option.value})</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveOption(index)}
                          className="text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={handleCancel}>
                انصراف
              </Button>
              <Button onClick={handleSubmit} className="bg-[#FF6B6B] hover:bg-[#ff5252]">
                <Save className="w-4 h-4 ml-2" />
                {editingField ? 'ذخیره تغییرات' : 'افزودن فیلد'}
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : fields.length > 0 ? (
          <div>
            <p className="text-gray-600 mb-4">
              برای تغییر ترتیب فیلدها، آن‌ها را با موس بگیرید و جابجا کنید
            </p>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={fields.map(f => f.id)}
                strategy={verticalListSortingStrategy}
              >
                {fields.map((field) => (
                  <SortableFieldItem
                    key={field.id}
                    field={field}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">هیچ فیلدی تعریف نشده است</h3>
            <p className="text-gray-600">برای شروع، یک فیلد جدید اضافه کنید</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SearchFields;
