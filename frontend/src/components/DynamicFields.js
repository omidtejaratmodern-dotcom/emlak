import React, { useEffect, useState } from 'react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { getActiveSearchFields } from '../lib/api';

/**
 * Component برای رندر داینامیک فیلدهای جستجو
 * @param {Object} values - مقادیر فعلی فیلدها
 * @param {Function} onChange - callback برای تغییر مقادیر
 * @param {string} mode - 'search' یا 'form' (برای Properties یا AddProperty)
 * @param {Array} excludeFields - لیست نام فیلدهایی که نباید نمایش داده شوند (مثلاً ['search', 'city'])
 */
const DynamicFields = ({ values, onChange, mode = 'search', excludeFields = [] }) => {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      const activeFields = await getActiveSearchFields();
      
      // Filter based on mode and use_in
      let filteredFields = activeFields.filter(field => {
        // Check use_in field
        if (field.use_in === 'both') return true;
        if (mode === 'search' && field.use_in === 'search') return true;
        if (mode === 'form' && field.use_in === 'form') return true;
        return false;
      });
      
      // Filter out excluded fields
      filteredFields = filteredFields.filter(
        field => !excludeFields.includes(field.name_en)
      );
      
      setFields(filteredFields);
    } catch (error) {
      console.error('Failed to fetch fields:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (fieldName, value) => {
    onChange(fieldName, value);
  };

  const renderField = (field) => {
    const value = values[field.name_en] || '';

    switch (field.field_type) {
      case 'text':
        return (
          <div key={field.id}>
            <label className="block text-sm font-semibold mb-2">{field.name_fa}</label>
            <Input
              placeholder={`${field.name_fa}...`}
              value={value}
              onChange={(e) => handleChange(field.name_en, e.target.value)}
            />
          </div>
        );

      case 'number':
        return (
          <div key={field.id}>
            <label className="block text-sm font-semibold mb-2">{field.name_fa}</label>
            <Input
              type="number"
              placeholder={`${field.name_fa}...`}
              value={value}
              onChange={(e) => handleChange(field.name_en, e.target.value)}
            />
          </div>
        );

      case 'select':
        return (
          <div key={field.id}>
            <label className="block text-sm font-semibold mb-2">{field.name_fa}</label>
            <Select 
              value={value} 
              onValueChange={(val) => handleChange(field.name_en, val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="انتخاب کنید" />
              </SelectTrigger>
              <SelectContent>
                {field.options && field.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.id} className="flex items-center gap-2">
            <Checkbox
              id={field.name_en}
              checked={value === 'true' || value === true}
              onCheckedChange={(checked) => handleChange(field.name_en, checked.toString())}
            />
            <label
              htmlFor={field.name_en}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {field.name_fa}
            </label>
          </div>
        );

      case 'range':
        // برای range دو input (min و max) نمایش می‌دهیم
        const minValue = values[`${field.name_en}_min`] || '';
        const maxValue = values[`${field.name_en}_max`] || '';
        
        return (
          <div key={field.id}>
            <label className="block text-sm font-semibold mb-2">{field.name_fa}</label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="حداقل"
                value={minValue}
                onChange={(e) => handleChange(`${field.name_en}_min`, e.target.value)}
              />
              <Input
                type="number"
                placeholder="حداکثر"
                value={maxValue}
                onChange={(e) => handleChange(`${field.name_en}_max`, e.target.value)}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="inline-block w-6 h-6 border-2 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {fields.map((field) => renderField(field))}
    </div>
  );
};

export default DynamicFields;
