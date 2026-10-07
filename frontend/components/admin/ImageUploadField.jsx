'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Link as LinkIcon,
  X,
  Image as ImageIcon,
  CheckCircle2,
  Loader2,
  Trash2,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { compressImage, formatFileSize } from '@/lib/imageCompressor';
import { API_BASE_URL } from '@/lib/api';
import CommonImage from '../CommonImage';

export default function ImageUploadField({
  label = 'Image',
  sublabel,
  value,
  onChange,
  multiple = false,
  maxWidth = 900,
  maxHeight = 900,
  quality = 0.75,
  folder = 'ecommerce/products',
  required = false,
  className = '',
}) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' by default | 'url'
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Helper to delete an image from Cloudinary
  const deleteCloudinaryImage = async (url) => {
    if (!url || typeof url !== 'string' || !url.includes('cloudinary.com')) return;
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      await fetch(`${API_BASE_URL}/upload/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ url }),
      });
    } catch (err) {
      console.error('Failed to delete image from Cloudinary:', err);
    }
  };

  // Normalize value for multi vs single
  const imageList = multiple
    ? Array.isArray(value)
      ? value
      : typeof value === 'string' && value.trim()
      ? [value.trim()]
      : []
    : [];

  const singleImage = !multiple ? (typeof value === 'string' ? value : '') : '';

  // Handle file selection from local device: Compress first -> Upload to Cloudinary -> Return WebP URL
  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setErrorMessage('');
    setIsCompressing(true);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      const fileArr = Array.from(files);

      if (multiple) {
        const compressedList = [];
        let totalOriginal = 0;
        let totalCompressed = 0;

        for (const file of fileArr) {
          if (!file.type.startsWith('image/')) continue;
          const result = await compressImage(file, { maxWidth, maxHeight, quality });
          compressedList.push(result.dataUrl);
          totalOriginal += result.originalSize;
          totalCompressed += result.compressedSize;
        }

        if (compressedList.length === 0) {
          setErrorMessage('Please select valid image files.');
          setIsCompressing(false);
          return;
        }

        // Upload pre-compressed WebP files to Cloudinary via backend
        const res = await fetch(`${API_BASE_URL}/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ images: compressedList, folder }),
        });

        const data = await res.json();
        if (!data.success || !data.urls || data.urls.length === 0) {
          throw new Error(data.message || 'Failed to upload images.');
        }

        const updatedList = [...imageList, ...data.urls];
        onChange(updatedList);

        const savedPercent = totalOriginal > 0
          ? Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100)
          : 0;

        setCompressionStats({
          text: `Uploaded ${data.urls.length} image(s) • Total ${formatFileSize(totalCompressed)} (${savedPercent}% space saved)`,
        });
      } else {
        const file = fileArr[0];
        if (!file.type.startsWith('image/')) {
          setErrorMessage('Please select a valid image file.');
          setIsCompressing(false);
          return;
        }

        const result = await compressImage(file, { maxWidth, maxHeight, quality });

        // Upload pre-compressed WebP file via backend
        const res = await fetch(`${API_BASE_URL}/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ image: result.dataUrl, folder }),
        });

        const data = await res.json();
        if (!data.success || !data.url) {
          throw new Error(data.message || 'Failed to upload image.');
        }

        // If replacing an existing image, delete old one
        if (singleImage && singleImage !== data.url) {
          deleteCloudinaryImage(singleImage);
        }

        onChange(data.url);
        setCompressionStats({
          text: `Uploaded & optimized • ${result.originalSizeFormatted} → ${result.compressedSizeFormatted} (${result.reductionPercent}% saved)`,
        });
      }
    } catch (err) {
      console.error('Image upload error:', err);
      setErrorMessage(err.message || 'Failed to compress and upload image.');
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer && e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Add image via URL
  const handleAddUrl = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (multiple) {
      onChange([...imageList, trimmed]);
      setUrlInput('');
    } else {
      onChange(trimmed);
      setUrlInput('');
    }
  };

  // Remove single image
  const handleRemoveSingle = () => {
    if (singleImage) deleteCloudinaryImage(singleImage);
    onChange('');
    setCompressionStats(null);
    setErrorMessage('');
  };

  // Remove one image from list
  const handleRemoveItem = (index) => {
    const itemToRemove = imageList[index];
    if (itemToRemove) deleteCloudinaryImage(itemToRemove);
    const updated = imageList.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  // Remove all images from list
  const handleRemoveAll = () => {
    imageList.forEach((url) => deleteCloudinaryImage(url));
    onChange([]);
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          {sublabel && <p className="text-[11px] text-slate-500 mt-0.5">{sublabel}</p>}
        </div>

        {/* Tab Switcher: Upload Device (Default) vs Paste URL */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'upload'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Upload Device
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'url'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            Paste URL
          </button>
        </div>
      </div>

      {/* Compression & Upload Stats Notification */}
      {compressionStats && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{compressionStats.text}</span>
          <span className="ml-auto text-[10px] uppercase font-bold text-emerald-600 bg-emerald-100/80 px-1.5 py-0.5 rounded">
            Stored in Cloudinary
          </span>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center justify-between">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TAB 1: UPLOAD FROM DEVICE */}
      {activeTab === 'upload' && (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />

          {/* SINGLE MODE: Empty or Uploaded */}
          {!multiple && (
            <>
              {singleImage ? (
                <div className="relative group rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden p-3 flex items-center gap-4">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center relative shadow-xs">
                    <CommonImage
                      src={singleImage}
                      alt="Uploaded preview"
                      wrapperClassName="w-full h-full"
                      objectFit="contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Image Ready & Optimized</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate font-mono">
                      Optimized WebP Image
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isCompressing}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveSingle}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50/50 scale-[0.99]'
                      : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-white'
                  }`}
                >
                  {isCompressing ? (
                    <div className="flex flex-col items-center justify-center py-3 space-y-2 text-blue-600">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <p className="text-xs font-bold text-slate-700">Compressing & uploading image...</p>
                      <p className="text-[11px] text-slate-400">Converting to WebP & cloud optimizing</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">
                          <span className="text-blue-600 hover:underline">Click to browse file</span> or drag & drop here
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          JPG, PNG, WEBP • Auto-compressed & cloud optimized
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* MULTI MODE (For Products): Gallery + Add Button */}
          {multiple && (
            <div className="space-y-3">
              {/* Dropzone Trigger */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50/50'
                    : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-white'
                }`}
              >
                {isCompressing ? (
                  <div className="flex flex-col items-center justify-center py-2 space-y-2 text-blue-600">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <p className="text-xs font-bold text-slate-700">Compressing & uploading images...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-1.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        <span className="text-blue-600 hover:underline">Select multiple product images</span> or drop them here
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Supports batch upload • First image will be primary cover
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Uploaded Gallery Grid */}
              {imageList.length > 0 && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Uploaded Product Images ({imageList.length})</span>
                    <button
                      type="button"
                      onClick={handleRemoveAll}
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove All
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {imageList.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group rounded-xl border border-slate-200 bg-white aspect-square overflow-hidden shadow-xs flex items-center justify-center"
                      >
                        <CommonImage
                          src={imgUrl}
                          alt={`Product preview ${idx + 1}`}
                          wrapperClassName="w-full h-full p-1"
                          objectFit="contain"
                        />

                        {/* Cover Badge on first image */}
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs">
                            Cover
                          </span>
                        )}

                        {/* Delete single button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveItem(idx);
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:scale-110 active:scale-90 cursor-pointer"
                          title="Delete image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PASTE URL */}
      {activeTab === 'url' && (
        <div className="space-y-3">
          {!multiple ? (
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={singleImage}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="https://... or any image URL"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 font-mono"
                />
                {singleImage && (
                  <button
                    type="button"
                    onClick={handleRemoveSingle}
                    className="px-3 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                    title="Clear URL"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>

              {/* Current single image preview */}
              {singleImage && (
                <div className="relative rounded-2xl border border-slate-200 bg-slate-50 p-2.5 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                    <CommonImage
                      src={singleImage}
                      alt="URL preview"
                      wrapperClassName="w-full h-full"
                      objectFit="contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800">Live Preview:</p>
                    <p className="text-[11px] text-slate-500 truncate font-mono">
                      Optimized Image URL
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste product image URL (https://...)"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddUrl}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {/* Gallery preview for multiple images */}
              {imageList.length > 0 && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Product Images ({imageList.length})</span>
                    <button
                      type="button"
                      onClick={handleRemoveAll}
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove All
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {imageList.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group rounded-xl border border-slate-200 bg-white aspect-square overflow-hidden shadow-xs flex items-center justify-center"
                      >
                        <img
                          src={imgUrl}
                          alt={`Product preview ${idx + 1}`}
                          className="w-full h-full object-contain p-1"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:scale-110 active:scale-90 cursor-pointer"
                          title="Delete image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
