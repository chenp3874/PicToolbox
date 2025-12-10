import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { CanvasArea } from './components/CanvasArea';
import { ToolsPanel } from './components/ToolsPanel';
import { HelpModal } from './components/HelpModal';
import { AppImage, DEFAULT_EDITS, EditState, ToolType } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<AppImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('adjust');
  const [isProcessing, setProcessing] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Helper to generate IDs
  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages: AppImage[] = Array.from(e.target.files).map((file) => {
        const f = file as File;
        return {
          id: generateId(),
          file: f,
          previewUrl: URL.createObjectURL(f),
          name: f.name,
          type: f.type,
          originalWidth: 0, 
          originalHeight: 0,
          edits: { ...DEFAULT_EDITS }
        };
      });

      // Load image dimensions
      newImages.forEach(img => {
        const i = new Image();
        i.onload = () => {
          setImages(prev => prev.map(p => {
             if (p.id === img.id) {
               return { ...p, originalWidth: i.width, originalHeight: i.height };
             }
             return p;
          }));
        };
        i.src = img.previewUrl;
      });

      setImages(prev => [...prev, ...newImages]);
      if (!selectedId && newImages.length > 0) {
        setSelectedId(newImages[0].id);
      }
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const handleUpdateEdits = (updates: Partial<EditState>) => {
    if (!selectedId) return;
    setImages(prev => prev.map(img => {
      if (img.id === selectedId) {
        return { ...img, edits: { ...img.edits, ...updates } };
      }
      return img;
    }));
  };

  const handleBatchUpdateEdits = (updates: Partial<EditState>, ids?: string[]) => {
    setImages(prev => prev.map(img => {
      if (ids && !ids.includes(img.id)) {
        return img;
      }
      return {
        ...img,
        edits: { ...img.edits, ...updates }
      };
    }));
  };

  const selectedImage = images.find(img => img.id === selectedId) || null;

  // Cleanup ObjectURLs on unmount
  useEffect(() => {
    return () => {
      images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prevent accidental close/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (images.length > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [images]);

  return (
    <div className="flex h-screen w-screen bg-gray-950 text-gray-100 font-sans">
      <Sidebar 
        images={images} 
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRemove={handleRemoveImage}
        onUpload={handleUpload}
      />
      
      <main className="flex-1 flex flex-col relative">
        <header className="h-14 bg-gray-900 border-b border-gray-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="font-bold text-lg tracking-tight">PicToolbox</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-400">
             <button 
                onClick={() => setIsHelpOpen(true)}
                className="hover:text-white transition-colors flex items-center gap-1.5"
             >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                功能说明
             </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <CanvasArea image={selectedImage} />
          <ToolsPanel 
            image={selectedImage}
            images={images}
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            updateEdits={handleUpdateEdits}
            onBatchUpdate={handleBatchUpdateEdits}
            isProcessing={isProcessing}
            setProcessing={setProcessing}
          />
        </div>
      </main>
      
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
};

export default App;