import React, { useState } from 'react';
import { AppImage, EditState, ToolType, DEFAULT_EDITS } from '../types';
import { Sliders, Maximize, Type, Download, Sun, Moon, RotateCw, FlipHorizontal, FlipVertical, Copy, RefreshCcw, CheckSquare } from 'lucide-react';
import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { processImage, generateFilename } from '../utils/processor';
import { BatchSelectionModal } from './BatchSelectionModal';

interface ToolsPanelProps {
  image: AppImage | null;
  images: AppImage[];
  activeTool: ToolType;
  setActiveTool: (t: ToolType) => void;
  updateEdits: (updates: Partial<EditState>) => void;
  onBatchUpdate: (updates: Partial<EditState>, ids?: string[]) => void;
  isProcessing: boolean;
  setProcessing: (b: boolean) => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  image,
  images,
  activeTool,
  setActiveTool,
  updateEdits,
  onBatchUpdate,
  isProcessing,
  setProcessing
}) => {
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [pendingBatchEdits, setPendingBatchEdits] = useState<Partial<EditState> | null>(null);
  const [batchModalTitle, setBatchModalTitle] = useState("批量应用");

  const handleDownloadSingle = async (format: 'image/jpeg' | 'image/png') => {
    if (!image) return;
    setProcessing(true);
    try {
      const blob = await processImage(image, format, format === 'image/jpeg' ? 0.9 : 1);
      if (blob) {
        FileSaver.saveAs(blob, generateFilename(image.name, format, '_edited'));
      }
    } catch (e) {
      console.error(e);
      alert('Error saving image');
    } finally {
      setProcessing(false);
    }
  };

  const handleBatchDownload = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    const zip = new JSZip();
    
    try {
      // Process all images
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const blob = await processImage(img, 'image/jpeg', 0.9);
        if (blob) {
          zip.file(generateFilename(img.name, 'image/jpeg', `_${i+1}`), blob);
        }
      }
      
      const content = await zip.generateAsync({ type: "blob" });
      FileSaver.saveAs(content, "images_toolbox_batch.zip");
    } catch (e) {
        console.error(e);
        alert('Batch processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const openBatchModal = (title: string, edits: Partial<EditState>) => {
     setBatchModalTitle(title);
     setPendingBatchEdits(edits);
     setIsBatchModalOpen(true);
  };

  const handleBatchConfirm = (ids: string[]) => {
    if (pendingBatchEdits) {
      onBatchUpdate(pendingBatchEdits, ids);
    }
    setIsBatchModalOpen(false);
    setPendingBatchEdits(null);
  };

  // Render Tool Controls
  const renderContent = () => {
    if (!image) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500 text-sm">
          <p>请选择一张图片进行编辑</p>
        </div>
      );
    }

    switch (activeTool) {
      case 'adjust':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">光效</h3>
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm flex items-center gap-2"><Sun size={14}/> 亮度</label>
                  <span className="text-xs text-gray-500">{image.edits.brightness}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={image.edits.brightness}
                  onChange={(e) => updateEdits({ brightness: Number(e.target.value) })}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm flex items-center gap-2"><Moon size={14}/> 对比度</label>
                  <span className="text-xs text-gray-500">{image.edits.contrast}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={image.edits.contrast}
                  onChange={(e) => updateEdits({ contrast: Number(e.target.value) })}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">变换</h3>
              <div className="grid grid-cols-3 gap-2">
                 <button 
                   onClick={() => updateEdits({ rotate: (image.edits.rotate + 90) % 360 })}
                   className="p-2 bg-gray-800 rounded hover:bg-gray-700 flex flex-col items-center gap-1 text-xs"
                 >
                   <RotateCw size={16}/> 旋转
                 </button>
                 <button 
                   onClick={() => updateEdits({ flipX: !image.edits.flipX })}
                   className={`p-2 rounded hover:bg-gray-700 flex flex-col items-center gap-1 text-xs ${image.edits.flipX ? 'bg-blue-600' : 'bg-gray-800'}`}
                 >
                   <FlipHorizontal size={16}/> 水平
                 </button>
                 <button 
                   onClick={() => updateEdits({ flipY: !image.edits.flipY })}
                   className={`p-2 rounded hover:bg-gray-700 flex flex-col items-center gap-1 text-xs ${image.edits.flipY ? 'bg-blue-600' : 'bg-gray-800'}`}
                 >
                   <FlipVertical size={16}/> 垂直
                 </button>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800 grid grid-cols-2 gap-2">
                <button 
                  onClick={() => updateEdits({ 
                    brightness: DEFAULT_EDITS.brightness, 
                    contrast: DEFAULT_EDITS.contrast, 
                    rotate: DEFAULT_EDITS.rotate, 
                    flipX: DEFAULT_EDITS.flipX, 
                    flipY: DEFAULT_EDITS.flipY 
                  })}
                  className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-xs flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={14} /> 重置当前
                </button>
                <button 
                  onClick={() => openBatchModal("重置所有调整", { 
                    brightness: DEFAULT_EDITS.brightness, 
                    contrast: DEFAULT_EDITS.contrast, 
                    rotate: DEFAULT_EDITS.rotate, 
                    flipX: DEFAULT_EDITS.flipX, 
                    flipY: DEFAULT_EDITS.flipY 
                  })}
                  className="bg-red-900/30 hover:bg-red-900/50 text-red-300 border border-red-900/50 py-2 rounded text-xs flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={14} /> 重置所有
                </button>
            </div>
          </div>
        );

      case 'resize':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
             <div className="space-y-4">
               <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">尺寸 (px)</h3>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">宽度</label>
                    <input 
                      type="number" 
                      value={image.edits.resizeWidth || image.originalWidth}
                      onChange={(e) => updateEdits({ resizeWidth: Number(e.target.value) })}
                      className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">高度</label>
                    <input 
                      type="number" 
                      value={image.edits.resizeHeight || image.originalHeight}
                      onChange={(e) => updateEdits({ resizeHeight: Number(e.target.value) })}
                      className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
               </div>
               <div className="flex items-center gap-2 text-xs text-gray-500">
                 <span>原始: {image.originalWidth} x {image.originalHeight}</span>
               </div>
               
               <div className="pt-2 space-y-2">
                 <button 
                   onClick={() => openBatchModal("批量应用尺寸", {
                     resizeWidth: image.edits.resizeWidth,
                     resizeHeight: image.edits.resizeHeight
                   })}
                   className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-xs flex items-center justify-center gap-2 transition-colors font-medium"
                 >
                   <Copy size={14} />
                   批量应用当前尺寸
                 </button>
                 
                 <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => updateEdits({ resizeWidth: null, resizeHeight: null })}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-xs flex items-center justify-center gap-2"
                    >
                      <RefreshCcw size={14} /> 重置当前
                    </button>
                    <button 
                      onClick={() => openBatchModal("重置所有尺寸", { resizeWidth: null, resizeHeight: null })}
                      className="bg-red-900/30 hover:bg-red-900/50 text-red-300 border border-red-900/50 py-2 rounded text-xs flex items-center justify-center gap-2"
                    >
                      <RefreshCcw size={14} /> 重置所有
                    </button>
                 </div>
               </div>
             </div>
          </div>
        );

      case 'watermark':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
             <div className="space-y-4">
               <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">文字水印</h3>
               <textarea 
                  placeholder="输入水印文字..."
                  value={image.edits.watermarkText}
                  onChange={(e) => updateEdits({ watermarkText: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-sm focus:border-blue-500 outline-none h-20 resize-none"
               />
               
               <div>
                  <label className="text-xs text-gray-500 mb-2 block">不透明度</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={image.edits.watermarkOpacity}
                    onChange={(e) => updateEdits({ watermarkOpacity: Number(e.target.value) })}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
               </div>

               <div>
                  <label className="text-xs text-gray-500 mb-2 block">颜色</label>
                  <div className="flex gap-2">
                    {['#ffffff', '#000000', '#ff0000', '#ffff00', '#00ff00', '#0000ff'].map(c => (
                      <button
                        key={c}
                        onClick={() => updateEdits({ watermarkColor: c })}
                        className={`w-6 h-6 rounded-full border border-gray-600 ${image.edits.watermarkColor === c ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
               </div>

               <div>
                 <label className="text-xs text-gray-500 mb-2 block">位置</label>
                 <div className="grid grid-cols-3 gap-2 w-24">
                    {['tl', 't', 'tr', 'l', 'center', 'r', 'bl', 'b', 'br'].map(pos => {
                       if (!['tl', 'tr', 'center', 'bl', 'br'].includes(pos)) return <div key={pos}/>;
                       return (
                         <button
                           key={pos}
                           onClick={() => updateEdits({ watermarkPosition: pos as any })}
                           className={`w-6 h-6 rounded border border-gray-700 ${image.edits.watermarkPosition === pos ? 'bg-blue-600 border-blue-600' : 'hover:bg-gray-800'}`}
                         />
                       )
                    })}
                 </div>
               </div>

               <div className="pt-2 space-y-2">
                 <button 
                   onClick={() => openBatchModal("批量应用水印", {
                     watermarkText: image.edits.watermarkText,
                     watermarkOpacity: image.edits.watermarkOpacity,
                     watermarkColor: image.edits.watermarkColor,
                     watermarkPosition: image.edits.watermarkPosition
                   })}
                   className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-xs flex items-center justify-center gap-2 transition-colors font-medium"
                 >
                   <CheckSquare size={14} />
                   批量应用当前水印
                 </button>
                 
                 <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => updateEdits({ 
                        watermarkText: '',
                        watermarkOpacity: DEFAULT_EDITS.watermarkOpacity,
                        watermarkColor: DEFAULT_EDITS.watermarkColor,
                        watermarkPosition: DEFAULT_EDITS.watermarkPosition
                      })}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-xs flex items-center justify-center gap-2"
                    >
                      <RefreshCcw size={14} /> 重置当前
                    </button>
                    <button 
                      onClick={() => openBatchModal("重置所有水印", { 
                        watermarkText: '',
                        watermarkOpacity: DEFAULT_EDITS.watermarkOpacity,
                        watermarkColor: DEFAULT_EDITS.watermarkColor,
                        watermarkPosition: DEFAULT_EDITS.watermarkPosition
                      })}
                      className="bg-red-900/30 hover:bg-red-900/50 text-red-300 border border-red-900/50 py-2 rounded text-xs flex items-center justify-center gap-2"
                    >
                      <RefreshCcw size={14} /> 重置所有
                    </button>
                 </div>
               </div>
             </div>
          </div>
        );

      case 'export':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="p-4 bg-gray-800 rounded-lg space-y-4">
              <h3 className="font-bold text-white">单张导出</h3>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => handleDownloadSingle('image/jpeg')}
                  disabled={isProcessing}
                  className="bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-sm disabled:opacity-50"
                >
                  下载 JPG
                </button>
                <button 
                  onClick={() => handleDownloadSingle('image/png')}
                  disabled={isProcessing}
                  className="bg-gray-700 hover:bg-gray-600 text-white py-2 rounded text-sm disabled:opacity-50"
                >
                  下载 PNG
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg space-y-4">
              <h3 className="font-bold text-gray-200">批量操作</h3>
              <p className="text-xs text-gray-500">当前列表中共有 {images.length} 张图片</p>
              
              <button 
                  onClick={handleBatchDownload}
                  disabled={isProcessing || images.length === 0}
                  className="w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? '处理中...' : (
                    <>
                      <Download size={16} />
                      打包下载全部 (ZIP)
                    </>
                  )}
              </button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <>
      <div className="w-80 bg-gray-900 border-l border-gray-700 flex flex-col h-full overflow-y-auto flex-shrink-0">
        {/* Tabs */}
        <div className="flex border-b border-gray-700 sticky top-0 bg-gray-900 z-10">
          {[
            { id: 'adjust', icon: Sliders, label: '调整' },
            { id: 'resize', icon: Maximize, label: '尺寸' },
            { id: 'watermark', icon: Type, label: '水印' },
            { id: 'export', icon: Download, label: '导出' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTool(tab.id as ToolType)}
              className={`flex-1 py-4 flex flex-col items-center justify-center text-xs gap-1 hover:bg-gray-800 transition-colors ${
                activeTool === tab.id ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-400'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-8 flex-1">
          {renderContent()}
        </div>
      </div>
      
      <BatchSelectionModal 
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        onConfirm={handleBatchConfirm}
        images={images}
        currentId={image?.id || null}
        title={batchModalTitle}
      />
    </>
  );
};