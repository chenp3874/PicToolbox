import React, { useRef, useEffect } from 'react';
import { AppImage } from '../types';

interface CanvasAreaProps {
  image: AppImage | null;
}

export const CanvasArea: React.FC<CanvasAreaProps> = ({ image }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  if (!image) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950 text-gray-500 flex-col">
        <p className="text-lg mb-2">👋 欢迎使用图片工具箱</p>
        <p className="text-sm">从左侧上传图片开始编辑</p>
      </div>
    );
  }

  // CSS Transforms for live preview (High Performance)
  const transformStyle = {
    transform: `
      rotate(${image.edits.rotate}deg) 
      scaleX(${image.edits.flipX ? -1 : 1}) 
      scaleY(${image.edits.flipY ? -1 : 1})
    `,
    filter: `brightness(${100 + image.edits.brightness}%) contrast(${100 + image.edits.contrast}%)`,
  };

  return (
    <div className="flex-1 bg-gray-950 relative overflow-hidden flex items-center justify-center p-8">
      <div 
        ref={containerRef}
        className="relative shadow-2xl transition-all duration-200"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
        }}
      >
        {/* Base Image with transforms */}
        <img
          src={image.previewUrl}
          alt="Preview"
          className="max-w-full max-h-[80vh] object-contain block bg-white" 
          style={transformStyle}
        />

        {/* Watermark Overlay (Positioned absolutely over the container, not transformed by CSS to prevent flipping text) */}
        {image.edits.watermarkText && (
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{
              // We need to match the image dimensions if we want perfect positioning, 
              // but for a simple preview, absolute positioning works 'okay' visually.
              // Note: True preview of watermark with rotation requires canvas. 
              // This is a rough UI approximation.
            }}
          >
             <div 
                className="absolute"
                style={{
                    color: image.edits.watermarkColor,
                    opacity: image.edits.watermarkOpacity,
                    fontSize: `${image.edits.watermarkSize}px`,
                    fontWeight: 'bold',
                    top: image.edits.watermarkPosition.includes('t') ? '20px' : image.edits.watermarkPosition === 'center' ? '50%' : undefined,
                    bottom: image.edits.watermarkPosition.includes('b') ? '20px' : undefined,
                    left: image.edits.watermarkPosition.includes('l') ? '20px' : image.edits.watermarkPosition === 'center' ? '50%' : undefined,
                    right: image.edits.watermarkPosition.includes('r') ? '20px' : undefined,
                    transform: image.edits.watermarkPosition === 'center' ? 'translate(-50%, -50%)' : 'none',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                }}
             >
                 {image.edits.watermarkText}
             </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-800/80 backdrop-blur px-4 py-2 rounded-full text-xs text-gray-300">
        预览模式 • {image.originalWidth} x {image.originalHeight} px
      </div>
    </div>
  );
};