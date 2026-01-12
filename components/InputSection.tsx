/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useCallback, useRef } from 'react';
import { Send, Loader2, ImagePlus, X } from 'lucide-react';
import { GenerationStatus } from '../types';

interface InputSectionProps {
  onGenerate: (prompt: string, image?: { base64: string, mimeType: string }) => void;
  status: GenerationStatus;
}

export const InputSection: React.FC<InputSectionProps> = ({ onGenerate, status }) => {
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLoading = status === GenerationStatus.LOADING;

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data url prefix (e.g. "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("檔案大小需小於 5MB");
        return;
      }
      // Check if it's an image
      if (!file.type.startsWith('image/')) {
        alert("請選擇圖片檔案");
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Enable submit if there is text input OR a file selected
    if ((input.trim() || selectedFile) && !isLoading) {
      let imageData;
      
      if (selectedFile) {
        try {
          const base64 = await blobToBase64(selectedFile);
          imageData = {
            base64,
            mimeType: selectedFile.type
          };
        } catch (error) {
          console.error("Failed to process image", error);
          return;
        }
      }

      onGenerate(input.trim(), imageData);
    }
  }, [input, selectedFile, isLoading, onGenerate]);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 px-4">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400 mb-3">
          您想創作什麼？
        </h2>
        <p className="text-zinc-400 text-lg">
          描述一個物體、圖標，或上傳照片將其轉換為向量藝術。
        </p>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur-lg"></div>
        <div className="relative flex items-center bg-zinc-900 rounded-xl border border-white/10 shadow-2xl overflow-hidden p-2 gap-2">
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
            accept="image/*"
          />

          <button
            type="button"
            onClick={triggerFileInput}
            disabled={isLoading}
            className="p-3 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors ml-1"
            title="上傳圖片"
          >
            <ImagePlus className="w-5 h-5" />
          </button>

          {previewUrl && (
            <div className="relative shrink-0 group/preview">
              <img 
                src={previewUrl} 
                alt="Upload preview" 
                className="w-10 h-10 rounded-md object-cover border border-white/20 bg-zinc-800"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -top-1.5 -right-1.5 bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-full p-0.5 border border-white/20 shadow-sm transition-all"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={selectedFile ? "加入指令（選填）..." : "例如：充滿未來感的賽博龐克頭盔..."}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-zinc-500 px-2 py-3 text-lg min-w-0"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={(!input.trim() && !selectedFile) || isLoading}
            className={`
              flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-200 shrink-0
              ${(!input.trim() && !selectedFile) || isLoading 
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95 shadow-lg shadow-white/10'}
            `}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="hidden sm:inline">製作中...</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">生成</span>
                <Send className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>
      
      {/* Quick suggestions - only show if no image selected */}
      {!selectedFile && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {['復古相機', '太空火箭', '摺紙鳥', '等距視角房屋'].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setInput(suggestion)}
              className="px-3 py-1.5 text-xs font-medium text-zinc-400 bg-zinc-800/50 border border-white/5 rounded-full hover:bg-zinc-800 hover:text-white hover:border-white/20 transition-all"
              disabled={isLoading}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};