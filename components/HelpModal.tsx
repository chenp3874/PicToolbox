import React from 'react';
import { X, Image, Sliders, Maximize, Type, Download, Layers } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-700 flex justify-between items-center bg-gray-800 rounded-t-xl">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
               <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
             </div>
             <h2 className="text-xl font-bold text-white">功能使用说明</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-gray-700 rounded-lg">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-blue-400 flex items-center gap-2">
              <Image size={20}/> 基础操作
            </h3>
            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 space-y-2 text-sm text-gray-300">
              <p>• <strong className="text-white">上传图片：</strong> 点击左侧栏的“上传图片”按钮或直接拖拽图片到页面中。</p>
              <p>• <strong className="text-white">选择图片：</strong> 在左侧列表中点击图片即可切换当前编辑对象。</p>
              <p>• <strong className="text-white">离线安全：</strong> 所有操作均在浏览器本地完成，图片不会上传至服务器，请放心使用。</p>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-green-400 flex items-center gap-2">
              <Sliders size={20}/> 编辑功能
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
                  <h4 className="font-medium text-white mb-2 flex items-center gap-2"><Sliders size={16}/> 调整与变换</h4>
                  <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                    <li>调整亮度与对比度</li>
                    <li>图片旋转 (90°)</li>
                    <li>水平或垂直翻转</li>
                  </ul>
               </div>
               <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
                  <h4 className="font-medium text-white mb-2 flex items-center gap-2"><Maximize size={16}/> 尺寸修改</h4>
                  <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                    <li>自定义宽度和高度</li>
                    <li>支持锁定比例缩放</li>
                  </ul>
               </div>
               <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
                  <h4 className="font-medium text-white mb-2 flex items-center gap-2"><Type size={16}/> 水印添加</h4>
                  <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                    <li>添加自定义文字水印</li>
                    <li>调整透明度、颜色</li>
                    <li>设置9个方位位置</li>
                  </ul>
               </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-400 flex items-center gap-2">
              <Layers size={20}/> 批量处理
            </h3>
            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 space-y-2 text-sm text-gray-300">
              <p>PicToolbox 强大的批量功能让效率倍增：</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-gray-400">
                 <li><strong className="text-white">批量尺寸：</strong> 在尺寸工具中设置好参数后，点击“批量应用”可将尺寸规则应用到选中的多张图片。</li>
                 <li><strong className="text-white">批量水印：</strong> 设置好水印样式后，一键应用到所有图片。</li>
                 <li><strong className="text-white">一键重置：</strong> 支持撤销所有图片的修改，恢复原始状态。</li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-orange-400 flex items-center gap-2">
              <Download size={20}/> 导出与保存
            </h3>
            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 space-y-2 text-sm text-gray-300">
              <p>• <strong className="text-white">单张导出：</strong> 支持导出为 JPG (体积小) 或 PNG (无损) 格式。</p>
              <p>• <strong className="text-white">批量打包：</strong> 点击“打包下载全部”，系统会自动将所有处理后的图片打包成 ZIP 文件供您下载。</p>
            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-700 bg-gray-800 rounded-b-xl flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors font-medium shadow-lg shadow-blue-900/20"
          >
            我明白了
          </button>
        </div>
      </div>
    </div>
  );
};