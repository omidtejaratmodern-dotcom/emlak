import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader } from 'lucide-react';
import { Button } from './ui/button';
import { uploadPropertyImages, upload360Images, deletePropertyImage } from '../lib/api';
import { toast } from 'sonner';

const ImageUploader = ({ 
  images = [], 
  onChange, 
  maxImages = 20,
  type = 'regular', // 'regular' or '360'
  label = 'تصاویر ملک'
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = async (event) => {
    const files = Array.from(event.target.files);
    await uploadFiles(files);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragOver(false);
    const files = Array.from(event.dataTransfer.files);
    await uploadFiles(files);
  };

  const uploadFiles = async (files) => {
    if (images.length + files.length > maxImages) {
      toast.error(`حداکثر ${maxImages} تصویر می‌توانید آپلود کنید`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });

      const uploadFunction = type === '360' ? upload360Images : uploadPropertyImages;
      const response = await uploadFunction(formData);
      
      const newImages = [...images, ...response.data.urls];
      onChange(newImages);
      
      toast.success(`${response.data.uploaded_count} تصویر با موفقیت آپلود شد`);
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error(error.response?.data?.detail || 'خطا در آپلود تصاویر');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageUrl, index) => {
    try {
      await deletePropertyImage(imageUrl);
      const newImages = images.filter((_, i) => i !== index);
      onChange(newImages);
      toast.success('تصویر حذف شد');
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('خطا در حذف تصویر');
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold">{label}</label>
        <span className="text-xs text-gray-500">
          {images.length} / {maxImages} تصویر
        </span>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragOver ? 'border-[#FF6B6B] bg-red-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader className="w-12 h-12 text-[#FF6B6B] animate-spin" />
            <p className="text-sm text-gray-600">در حال آپلود...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700">
                تصاویر را اینجا بکشید یا کلیک کنید
              </p>
              <p className="text-xs text-gray-500 mt-1">
                فرمت‌های مجاز: JPG, PNG, WebP - حداکثر {type === '360' ? '15' : '10'} مگابایت
              </p>
            </div>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
              id={`file-input-${type}`}
            />
            <label htmlFor={`file-input-${type}`}>
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(`file-input-${type}`).click();
                }}
              >
                <ImageIcon className="w-4 h-4 ml-2" />
                انتخاب تصاویر
              </Button>
            </label>
          </div>
        )}
      </div>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((imageUrl, index) => (
            <div
              key={index}
              className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200"
            >
              <img
                src={imageUrl.startsWith('http') ? imageUrl : `${process.env.REACT_APP_BACKEND_URL}${imageUrl}`}
                alt={`تصویر ${index + 1}`}
                className="w-full h-full object-cover"
              />
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-[#FF6B6B] text-white text-xs px-2 py-1 rounded">
                  تصویر اصلی
                </div>
              )}
              <button
                type="button"
                onClick={() => handleDelete(imageUrl, index)}
                className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {type === '360' && images.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
          <p className="font-semibold mb-1">💡 نکته:</p>
          <p>تصاویر 360 درجه به صورت تعاملی در صفحه جزئیات ملک نمایش داده می‌شوند</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
