import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Eraser, Eye, RotateCcw, Upload, X } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type { Category, CategoryIconKey, CategoryStageVariant } from '../lib/types';
import {
  ACCENT_COLOR_PRESETS,
  CATEGORY_ICON_OPTIONS,
  STAGE_VARIANTS,
  isTransparencyCapableUrl,
  resolveCategoryShowcase,
} from '../lib/categoryShowcase';
import { slugify } from '../lib/utils';
import { useUiStore } from '../store/uiStore';
import { ProductCategoryComposition } from '../components/showcase/ProductCategoryComposition';

interface CategoryAdminEditorProps {
  editingCategory: Category | null;
  rootCategories: Category[];
  defaultDisplayOrder: number;
  onClose: () => void;
  onSaved: () => void;
}

export function CategoryAdminEditor({
  editingCategory,
  rootCategories,
  defaultDisplayOrder,
  onClose,
  onSaved,
}: CategoryAdminEditorProps) {
  const pushToast = useUiStore((s) => s.pushToast);

  const initialShowcase = useMemo(() => {
    if (editingCategory) {
      return resolveCategoryShowcase(editingCategory, editingCategory.displayOrder || 0);
    }
    return {
      productImage: '',
      originalProductImage: '',
      isTransparentCutout: false,
      iconUrl: '',
      iconKey: 'shield' as CategoryIconKey,
      accentColor: '#F5B820',
      stageVariant: 'diagonal-charcoal' as CategoryStageVariant,
      imageScale: 1.18,
      imageOffsetX: 14,
      imageOffsetY: -16,
      overflowAmount: 24,
      imageRotation: -4,
      shortLabel: 'Industrial Series',
      showInShowcase: true,
      isDarkStage: true,
    };
  }, [editingCategory]);

  const [name, setName] = useState(editingCategory?.name || '');
  const [description, setDescription] = useState(editingCategory?.description || '');
  const [image, setImage] = useState(editingCategory?.image || '');
  const [parentId, setParentId] = useState(editingCategory?.parentId || '');
  const [displayOrder, setDisplayOrder] = useState(editingCategory?.displayOrder ?? defaultDisplayOrder);
  const [active, setActive] = useState(editingCategory?.active ?? true);

  // Layered showcase state
  const [productImage, setProductImage] = useState(initialShowcase.productImage);
  const [originalProductImage, setOriginalProductImage] = useState(initialShowcase.originalProductImage);
  const [isTransparentCutout, setIsTransparentCutout] = useState(initialShowcase.isTransparentCutout);
  const [iconUrl, setIconUrl] = useState(initialShowcase.iconUrl);
  const [iconKey, setIconKey] = useState<CategoryIconKey>(initialShowcase.iconKey);
  const [accentColor, setAccentColor] = useState(initialShowcase.accentColor);
  const [stageVariant, setStageVariant] = useState<CategoryStageVariant>(initialShowcase.stageVariant);
  const [imageScale, setImageScale] = useState(initialShowcase.imageScale);
  const [imageOffsetX, setImageOffsetX] = useState(initialShowcase.imageOffsetX);
  const [imageOffsetY, setImageOffsetY] = useState(initialShowcase.imageOffsetY);
  const [overflowAmount, setOverflowAmount] = useState(initialShowcase.overflowAmount);
  const [imageRotation, setImageRotation] = useState(initialShowcase.imageRotation);
  const [shortLabel, setShortLabel] = useState(initialShowcase.shortLabel);
  const [showInShowcase, setShowInShowcase] = useState(initialShowcase.showInShowcase);

  // Background removal controls
  const [fuzzPercent, setFuzzPercent] = useState(10);
  const [trimEdges, setTrimEdges] = useState(true);
  const [showGuideBorder, setShowGuideBorder] = useState(true);
  const [uploadingProduct, setUploadingProduct] = useState(false);
  const [processingBg, setProcessingBg] = useState(false);

  const { data: bgStatus } = useQuery({
    queryKey: ['admin-bg-removal-status'],
    queryFn: () => apiRequest<{ available: boolean; engine: string }>('/api/admin/bg-removal-status'),
  });

  const bgRemovalAvailable = Boolean(bgStatus?.available);
  const currentSourceForRemoval = originalProductImage || productImage;
  const canAttemptBgRemoval =
    bgRemovalAvailable &&
    Boolean(currentSourceForRemoval) &&
    (currentSourceForRemoval.startsWith('/uploads/') ||
      currentSourceForRemoval.startsWith('/src/assets/images/'));

  const previewCategory: Category = useMemo(
    () => ({
      id: editingCategory?.id || 'preview-cat',
      name: name.trim() || 'Category Title',
      slug: editingCategory?.slug || slugify(name || 'preview-category'),
      description:
        description.trim() || 'Short supporting description shown on the layered showcase card.',
      image,
      parentId: parentId || null,
      displayOrder: Number(displayOrder) || 1,
      active,
      createdAt: '',
      updatedAt: '',
    }),
    [editingCategory, name, description, image, parentId, displayOrder, active]
  );

  const previewConfig = useMemo(
    () =>
      resolveCategoryShowcase({
        ...previewCategory,
        showcase: {
          productImage,
          originalProductImage,
          isTransparentCutout,
          iconUrl,
          iconKey,
          accentColor,
          stageVariant,
          imageScale,
          imageOffsetX,
          imageOffsetY,
          overflowAmount,
          imageRotation,
          shortLabel,
          showInShowcase,
        },
      }),
    [
      previewCategory,
      productImage,
      originalProductImage,
      isTransparentCutout,
      iconUrl,
      iconKey,
      accentColor,
      stageVariant,
      imageScale,
      imageOffsetX,
      imageOffsetY,
      overflowAmount,
      imageRotation,
      shortLabel,
      showInShowcase,
    ]
  );

  const handleUploadProductImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProduct(true);
    try {
      const up = await uploadFile('/api/admin/upload', file, `${name || 'Category'} cutout`);
      const isTransparentType = file.type === 'image/png' || file.type === 'image/webp';
      setOriginalProductImage(up.url);
      setProductImage(up.url);
      setIsTransparentCutout(isTransparentType);
      if (!image) setImage(up.url);
      pushToast(
        isTransparentType
          ? 'Transparent-capable PNG/WebP uploaded with alpha preserved.'
          : 'Image uploaded. Use "Remove Background" below if it has a solid background.'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingProduct(false);
      e.target.value = '';
    }
  };

  const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFile('/api/admin/upload', file, `${name || 'Category'} cover`);
      setImage(up.url);
      pushToast('Catalog thumbnail image uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFile('/api/admin/upload', file, `${name || 'Category'} icon`);
      setIconUrl(up.url);
      pushToast('Custom category icon uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Icon upload failed.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveBackground = async () => {
    if (!currentSourceForRemoval) return;
    setProcessingBg(true);
    try {
      const result = await apiRequest<{ url: string; originalUrl: string; width: number; height: number }>(
        '/api/admin/remove-background',
        {
          method: 'POST',
          body: JSON.stringify({
            imageUrl: currentSourceForRemoval,
            fuzzPercent,
            trim: trimEdges,
            featherEdges: true,
          }),
        }
      );
      setOriginalProductImage(result.originalUrl);
      setProductImage(result.url);
      setIsTransparentCutout(true);
      pushToast(`Background removed cleanly (${result.width}×${result.height} transparent PNG saved separately).`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Background removal failed.', 'error');
    } finally {
      setProcessingBg(false);
    }
  };

  const handleRevertToOriginal = () => {
    if (!originalProductImage) return;
    setProductImage(originalProductImage);
    setIsTransparentCutout(isTransparencyCapableUrl(originalProductImage));
    pushToast('Reverted Layer 2 image to original upload.');
  };

  const resetPositioning = () => {
    setImageScale(1.18);
    setImageOffsetX(14);
    setImageOffsetY(-16);
    setOverflowAmount(24);
    setImageRotation(-4);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        parentId: parentId || null,
        displayOrder: Number(displayOrder) || 0,
        active,
        showcase: {
          productImage: productImage.trim(),
          originalProductImage: originalProductImage.trim(),
          isTransparentCutout,
          iconUrl: iconUrl.trim(),
          iconKey,
          accentColor,
          stageVariant,
          imageScale: Number(imageScale),
          imageOffsetX: Number(imageOffsetX),
          imageOffsetY: Number(imageOffsetY),
          overflowAmount: Number(overflowAmount),
          imageRotation: Number(imageRotation),
          shortLabel: shortLabel.trim(),
          showInShowcase,
        },
      };

      return editingCategory
        ? apiRequest(`/api/admin/categories/${editingCategory.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : apiRequest('/api/admin/categories', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
    },
    onSuccess: () => {
      pushToast(editingCategory ? 'Category composition saved.' : 'New category created.');
      onSaved();
    },
    onError: (err) => {
      pushToast(err instanceof Error ? err.message : 'Unable to save category.', 'error');
    },
  });

  const hasProcessedSeparation =
    Boolean(originalProductImage) &&
    Boolean(productImage) &&
    originalProductImage !== productImage;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#101820]/75 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Category composition editor"
    >
      <div className="bg-white w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#101820] text-white flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {editingCategory ? `Edit Composition: ${editingCategory.name}` : 'Create Showcase Category'}
            </h2>
            <p className="text-xs text-white/65">
              Configure independent background geometry, transparent cutout positioning, and brand accents.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="p-2 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Form Controls */}
          <div className="lg:col-span-7 p-6 space-y-6 border-b lg:border-b-0 lg:border-r border-slate-200">
            {/* 1. Core Details */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-[#174D82]">
                Category Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category Name *</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Welding Gloves"
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Short Label (Kicker)</label>
                  <input
                    value={shortLabel}
                    onChange={(e) => setShortLabel(e.target.value)}
                    placeholder="e.g. Heat & Fabrication"
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold mb-1">Parent Category</label>
                  <select
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-xs bg-white"
                  >
                    <option value="">Root Category</option>
                    {rootCategories
                      .filter((c) => c.id !== editingCategory?.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      className="accent-[#101820]"
                    />
                    <span>Active on site</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showInShowcase}
                      onChange={(e) => setShowInShowcase(e.target.checked)}
                      className="accent-[#174D82]"
                    />
                    <span>Featured 6-grid</span>
                  </label>
                </div>
              </div>
            </section>

            {/* 2. Layer 2: Product Cutout Upload & Real Background Removal */}
            <section className="space-y-3 pt-5 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-[#174D82]">
                  Layer 2 · Floating Product Image
                </h3>
                {productImage && (
                  <span className="text-[11px] font-medium text-slate-500">
                    {isTransparencyCapableUrl(productImage)
                      ? 'PNG/WebP (alpha preserved)'
                      : 'Opaque format (JPG)'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  value={productImage}
                  onChange={(e) => {
                    const next = e.target.value;
                    setProductImage(next);
                    setIsTransparentCutout(isTransparencyCapableUrl(next));
                  }}
                  placeholder="/src/assets/images/cutouts/... or /uploads/..."
                  className="flex-1 min-w-[200px] px-3 py-2 border border-slate-300 text-xs font-mono"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#101820] hover:bg-[#174D82] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingProduct ? 'Uploading...' : 'Upload PNG / JPG'}</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    onChange={handleUploadProductImage}
                    className="hidden"
                    disabled={uploadingProduct}
                  />
                </label>
              </div>

              {/* Separate Original vs Processed Cutout Preview */}
              {(productImage || originalProductImage) && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-[#F4F5F7] border border-slate-200">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Original Upload
                    </p>
                    <div className="h-20 bg-white border border-slate-200 flex items-center justify-center p-1 overflow-hidden">
                      {originalProductImage ? (
                        <img
                          src={originalProductImage}
                          alt="Original upload"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">Same as active</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Active Layer 2
                      </p>
                      {hasProcessedSeparation && (
                        <button
                          type="button"
                          onClick={handleRevertToOriginal}
                          className="text-[10px] font-semibold text-[#174D82] hover:underline cursor-pointer"
                        >
                          Revert
                        </button>
                      )}
                    </div>
                    <div className="h-20 admin-checkerboard border border-slate-200 flex items-center justify-center p-1 overflow-hidden">
                      {productImage ? (
                        <img
                          src={productImage}
                          alt="Active cutout"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-500">Vector fallback</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Optional Server-Side Background Removal Controls */}
              <div className="p-3 bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Eraser className="w-4 h-4 text-[#174D82]" />
                    <span className="text-xs font-semibold text-[#101820]">
                      Server-Side Background Removal
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveBackground}
                    disabled={!canAttemptBgRemoval || processingBg}
                    className="px-3 py-1.5 bg-[#174D82] hover:bg-[#101820] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {processingBg ? 'Processing PNG...' : 'Remove Solid Background'}
                  </button>
                </div>

                {bgRemovalAvailable ? (
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <label className="flex items-center gap-2 flex-1 min-w-[160px]">
                      <span className="whitespace-nowrap">Sensitivity: {fuzzPercent}%</span>
                      <input
                        type="range"
                        min={4}
                        max={24}
                        step={1}
                        value={fuzzPercent}
                        onChange={(e) => setFuzzPercent(Number(e.target.value))}
                        className="flex-1 accent-[#174D82]"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={trimEdges}
                        onChange={(e) => setTrimEdges(e.target.checked)}
                        className="accent-[#174D82]"
                      />
                      <span>Trim empty margins</span>
                    </label>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Server image processor unavailable — upload a transparent PNG or WebP directly to preserve clean edges.
                  </p>
                )}
              </div>

              {/* Legacy Cover Thumbnail */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="w-full text-[11px] font-semibold text-slate-500">
                  Catalog / Mega-Menu Cover Thumbnail (optional)
                </label>
                <input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/uploads/..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 border border-slate-300 text-xs font-mono"
                />
                <label className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold cursor-pointer whitespace-nowrap">
                  Upload Cover
                  <input type="file" accept="image/*" onChange={handleUploadCoverImage} className="hidden" />
                </label>
              </div>
            </section>

            {/* 3. Layer 1 & Layer 3: Stage Variant, Accent Color & Icon */}
            <section className="space-y-4 pt-5 border-t border-slate-200">
              <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-[#174D82]">
                Layer 1 &amp; 3 · Geometric Stage &amp; Brand Accents
              </h3>

              <div>
                <p className="text-xs font-semibold mb-2">Background Panel Composition</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STAGE_VARIANTS.map((v) => {
                    const selected = stageVariant === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setStageVariant(v.id)}
                        className={`p-2 text-left border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#F5B820] bg-[#101820]/5 ring-1 ring-[#F5B820]'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-5 h-5 shrink-0 border border-black/15"
                            style={{ backgroundColor: v.swatchBg }}
                          />
                          <span className="text-xs font-semibold text-[#101820] truncate">
                            {v.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-2">Accent Color</label>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {ACCENT_COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setAccentColor(preset.hex)}
                        title={preset.label}
                        aria-label={`Select accent color ${preset.label}`}
                        className={`w-7 h-7 border cursor-pointer ${
                          accentColor.toLowerCase() === preset.hex.toLowerCase()
                            ? 'ring-2 ring-[#101820] ring-offset-1 border-white'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      aria-label="Custom accent color"
                      className="w-7 h-7 border border-slate-300 cursor-pointer p-0"
                    />
                  </div>
                  <input
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-2">Category Icon</label>
                  <div className="space-y-2">
                    <select
                      value={iconKey}
                      onChange={(e) => setIconKey(e.target.value as CategoryIconKey)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 text-xs bg-white"
                    >
                      {CATEGORY_ICON_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <input
                        value={iconUrl}
                        onChange={(e) => setIconUrl(e.target.value)}
                        placeholder="Optional custom icon URL"
                        className="flex-1 min-w-0 px-2.5 py-1.5 border border-slate-300 text-[11px] font-mono"
                      />
                      <label className="px-2.5 py-1.5 border border-slate-300 bg-white text-[11px] font-semibold cursor-pointer whitespace-nowrap">
                        Upload
                        <input type="file" accept="image/png,image/webp,image/jpeg" onChange={handleUploadIcon} className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Layer 2 Positioning & Overflow Sliders */}
            <section className="space-y-3 pt-5 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-[#174D82]">
                  Cutout Scale, Position &amp; Frame Overflow
                </h3>
                <button
                  type="button"
                  onClick={resetPositioning}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#101820] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 text-xs">
                <label className="block">
                  <span className="flex justify-between font-medium mb-1">
                    <span>Image Scale</span>
                    <span className="font-mono tabular-nums text-slate-500">{imageScale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={0.7}
                    max={1.65}
                    step={0.02}
                    value={imageScale}
                    onChange={(e) => setImageScale(Number(e.target.value))}
                    className="w-full accent-[#174D82]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-medium mb-1">
                    <span>Top Overflow Outside Frame</span>
                    <span className="font-mono tabular-nums text-slate-500">{overflowAmount}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={1}
                    value={overflowAmount}
                    onChange={(e) => setOverflowAmount(Number(e.target.value))}
                    className="w-full accent-[#174D82]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-medium mb-1">
                    <span>Horizontal Position (X)</span>
                    <span className="font-mono tabular-nums text-slate-500">{imageOffsetX}%</span>
                  </span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={imageOffsetX}
                    onChange={(e) => setImageOffsetX(Number(e.target.value))}
                    className="w-full accent-[#174D82]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-medium mb-1">
                    <span>Vertical Position (Y)</span>
                    <span className="font-mono tabular-nums text-slate-500">{imageOffsetY}%</span>
                  </span>
                  <input
                    type="range"
                    min={-45}
                    max={35}
                    step={1}
                    value={imageOffsetY}
                    onChange={(e) => setImageOffsetY(Number(e.target.value))}
                    className="w-full accent-[#174D82]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="flex justify-between font-medium mb-1">
                    <span>Angle Tilt (Rotation)</span>
                    <span className="font-mono tabular-nums text-slate-500">{imageRotation}°</span>
                  </span>
                  <input
                    type="range"
                    min={-25}
                    max={25}
                    step={1}
                    value={imageRotation}
                    onChange={(e) => setImageRotation(Number(e.target.value))}
                    className="w-full accent-[#174D82]"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Right: Live 3-Layer Composition Preview */}
          <div className="lg:col-span-5 bg-[#F4F5F7] industrial-surface-light p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#101820]">
                <Eye className="w-4 h-4 text-[#174D82]" />
                <span>Live Composition Preview</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideBorder((v) => !v)}
                className={`px-2.5 py-1 text-[11px] font-semibold border cursor-pointer ${
                  showGuideBorder
                    ? 'bg-[#101820] text-[#F5B820] border-[#101820]'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                {showGuideBorder ? 'Hide Frame Guide' : 'Show Frame Guide'}
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center py-14 px-4 overflow-visible">
              <div className="w-full max-w-[380px] overflow-visible">
                <ProductCategoryComposition
                  category={previewCategory}
                  configOverride={previewConfig}
                  previewMode
                  showGuideBorder={showGuideBorder}
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 text-center mt-2">
              Dashed guide shows Layer 1 boundary. Transparent PNG cutouts extend freely above and outside the frame.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => saveMutation.mutate()}
            disabled={!name.trim() || saveMutation.isPending}
            className="px-6 py-2 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-xs font-bold cursor-pointer"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Composition'}
          </button>
        </div>
      </div>
    </div>
  );
}
