import React from 'react';
import { AppImage } from '../types';
import { Plus, X, Image as ImageIcon } from 'lucide-react';

interface SidebarProps {
  images: AppImage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  images,
  selectedId,
  onSelect,
  onRemove,
  onUpload,
}) => {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold text-white mb-4">图片列表 ({images.length})</h2>
        <label className="flex items-center justify-center w-full h-12 bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer transition-colors">
          <Plus className="w-5 h-5 mr-2" />
          <span className="font-medium">上传图片</span>
          <input
            type="file"
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            multiple
            onChange={onUpload}
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {images.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
            <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">暂无图片</p>
            <p className="text-xs">支持批量上传</p>
          </div>
        )}
        
        {images.map((img) => (
          <div
            key={img.id}
            onClick={() => onSelect(img.id)}
            className={`relative group flex items-center p-2 rounded-lg cursor-pointer border transition-all ${
              selectedId === img.id
                ? 'bg-gray-800 border-blue-500 shadow-md'
                : 'bg-transparent border-transparent hover:bg-gray-800'
            }`}
          >
            <div className="w-12 h-12 flex-shrink-0 bg-gray-950 rounded overflow-hidden mr-3">
              <img
                src={img.previewUrl}
                alt={img.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-200 truncate">
                {img.name}
              </p>
              <p className="text-xs text-gray-500">
                {img.originalWidth} x {img.originalHeight}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(img.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-gray-400 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};