import React, { useState, useEffect } from 'react';
import { AppImage } from '../types';
import { X, Check } from 'lucide-react';

interface BatchSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
  images: AppImage[];
  currentId: string | null;
  title?: string;
}

export const BatchSelectionModal: React.FC<BatchSelectionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  images,
  currentId,
  title = "批量应用设置"
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Reset selection when opening
  useEffect(() => {
    if (isOpen) {
      // Default to selecting all images
      setSelectedIds(images.map(i => i.id));
    }
  }, [isOpen, images]);

  if (!isOpen) return null;

  const toggleAll = () => {
    if (selectedIds.length === images.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(images.map(i => i.id));
    }
  };

  const toggleOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(i => i !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800 rounded-t-xl">
          <h3 className="font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-3 border-b border-gray-700 bg-gray-800/50">
           <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white select-none">
              <input 
                type="checkbox" 
                checked={selectedIds.length === images.length && images.length > 0}
                onChange={toggleAll}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="font-medium">全选所有图片 ({selectedIds.length}/{images.length})</span>
           </label>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
           {images.length === 0 ? (
             <div className="text-center text-gray-500 py-8">无图片可选</div>
           ) : images.map(img => (
             <label 
                key={img.id} 
                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer border transition-all select-none ${
                  selectedIds.includes(img.id) 
                    ? 'bg-blue-900/20 border-blue-500/50 hover:bg-blue-900/30' 
                    : 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-gray-600'
                }`}
             >
                <input 
                  type="checkbox"
                  checked={selectedIds.includes(img.id)}
                  onChange={() => toggleOne(img.id)}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div className="w-10 h-10 bg-gray-950 rounded overflow-hidden flex-shrink-0 border border-gray-700">
                  <img src={img.previewUrl} className="w-full h-full object-cover" alt={img.name} />
                </div>
                <div className="flex-1 min-w-0">
                   <div className="flex items-center gap-2">
                     <p className="text-sm text-gray-200 truncate font-medium">{img.name}</p>
                     {img.id === currentId && (
                        <span className="text-[10px] bg-blue-600/30 text-blue-200 px-1.5 py-0.5 rounded border border-blue-500/30">当前</span>
                     )}
                   </div>
                   <p className="text-xs text-gray-500">{img.originalWidth} x {img.originalHeight}</p>
                </div>
             </label>
           ))}
        </div>

        <div className="p-4 border-t border-gray-700 flex justify-end gap-3 bg-gray-800 rounded-b-xl">
          <button 
            onClick={onClose} 
            className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            取消
          </button>
          <button 
            onClick={() => onConfirm(selectedIds)}
            disabled={selectedIds.length === 0}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
          >
            <Check size={16} />
            确认应用
          </button>
        </div>
      </div>
    </div>
  );
};