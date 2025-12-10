export interface EditState {
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  rotate: number; // degrees
  flipX: boolean;
  flipY: boolean;
  watermarkText: string;
  watermarkColor: string;
  watermarkSize: number;
  watermarkOpacity: number;
  watermarkPosition: 'center' | 'tl' | 'tr' | 'bl' | 'br';
  resizeWidth: number | null;
  resizeHeight: number | null;
  mosaicRects: Array<{ x: number; y: number; w: number; h: number }>;
}

export interface AppImage {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  type: string;
  originalWidth: number;
  originalHeight: number;
  edits: EditState;
}

export type ToolType = 'adjust' | 'resize' | 'watermark' | 'mosaic' | 'export';

export const DEFAULT_EDITS: EditState = {
  brightness: 0,
  contrast: 0,
  rotate: 0,
  flipX: false,
  flipY: false,
  watermarkText: '',
  watermarkColor: '#ffffff',
  watermarkSize: 24,
  watermarkOpacity: 0.8,
  watermarkPosition: 'br',
  resizeWidth: null,
  resizeHeight: null,
  mosaicRects: [],
};