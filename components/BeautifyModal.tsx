"use client";

import { useEffect, type ChangeEvent } from "react";
import type { ErrorCorrectionLevel } from "qr-code-styling";
import {
  COLOR_PRESETS,
  CORNER_STYLE_OPTIONS,
  DEFAULT_QR_CONFIG,
  DOT_STYLE_OPTIONS,
  type QrCenterIconType,
  type QrConfig,
} from "@/lib/qr-types";
import { QrCodeRenderer } from "@/components/QrCodeRenderer";

interface BeautifyModalProps {
  open: boolean;
  draft: QrConfig;
  onChange: (next: QrConfig) => void;
  onClose: () => void;
  onApply: () => void;
  onExportPng: () => void;
  onExportSvg: () => void;
}

/**
 * 二维码美化配置弹窗：支持预设配色、自定义色值、码点/码眼形态、中心徽标/上传 Logo、容错等级与底部文字。
 */
export function BeautifyModal({
  open,
  draft,
  onChange,
  onClose,
  onApply,
  onExportPng,
  onExportSvg,
}: BeautifyModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...draft,
          centerIcon: "custom",
          customLogoUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="beautify-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-lg bg-surface text-on-surface border border-outline shadow-xl overflow-hidden my-auto">
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-outline">
          <div className="flex flex-col gap-1">
            <h2 id="beautify-modal-title" className="text-xl font-semibold text-on-surface">
              美化二维码
            </h2>
            <p className="text-sm text-on-surface-muted">
              调整配色方案、码点形状、中心徽标与底部文字，右侧实时查看效果。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹框"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface text-on-surface-muted border border-outline hover:bg-surface-low hover:text-on-surface transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start max-h-[75vh] overflow-y-auto">
          {/* 左侧控制面板 */}
          <div className="md:col-span-7 flex flex-col gap-5">
            {/* 预设配色 + 自定义颜色 */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-on-surface">预设配色</span>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const isActive =
                    draft.fgColor.toLowerCase() === preset.fg.toLowerCase() &&
                    draft.bgColor.toLowerCase() === preset.bg.toLowerCase();
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onChange({ ...draft, fgColor: preset.fg, bgColor: preset.bg })
                      }
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "border-primary bg-surface-low text-primary"
                          : "border-outline bg-surface hover:bg-surface-low text-on-surface"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-outline"
                        style={{ backgroundColor: preset.fg }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex items-center justify-between gap-2 px-3 py-2 rounded border border-outline bg-surface-low cursor-pointer">
                  <span className="text-xs font-medium text-on-surface">前景色</span>
                  <input
                    type="color"
                    value={draft.fgColor}
                    onChange={(e) => onChange({ ...draft, fgColor: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 px-3 py-2 rounded border border-outline bg-surface-low cursor-pointer">
                  <span className="text-xs font-medium text-on-surface">背景色</span>
                  <input
                    type="color"
                    value={draft.bgColor}
                    onChange={(e) => onChange({ ...draft, bgColor: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
              </div>
            </div>

            {/* 码点形态 */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-on-surface">码点形态</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DOT_STYLE_OPTIONS.map((opt) => {
                  const active = draft.dotStyle === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ ...draft, dotStyle: opt.value })}
                      className={`px-2.5 py-2 rounded border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-surface-low text-primary"
                          : "border-outline bg-surface text-on-surface hover:bg-surface-low"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 码眼风格 */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-on-surface">码眼风格</span>
              <div className="grid grid-cols-3 gap-2">
                {CORNER_STYLE_OPTIONS.map((opt) => {
                  const active = draft.cornerStyle === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ ...draft, cornerStyle: opt.value })}
                      className={`px-3 py-2 rounded border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-surface-low text-primary"
                          : "border-outline bg-surface text-on-surface hover:bg-surface-low"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 中心徽标与容错等级 */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-on-surface">中心徽标</span>
                <select
                  value={draft.centerIcon}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      centerIcon: e.target.value as QrCenterIconType,
                    })
                  }
                  className="w-full px-3 py-2 rounded bg-surface border border-outline text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="none">无徽标</option>
                  <option value="link">链接符号</option>
                  <option value="shield">认证盾牌</option>
                  <option value="star">星标徽章</option>
                  <option value="custom">自定义上传 Logo</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-on-surface">容错等级</span>
                <select
                  value={draft.ecc}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      ecc: e.target.value as ErrorCorrectionLevel,
                    })
                  }
                  className="w-full px-3 py-2 rounded bg-surface border border-outline text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30% 推荐印刷)</option>
                </select>
              </label>
            </div>

            {/* 自定义 Logo 上传 */}
            <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded border border-dashed border-outline bg-surface-low">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-on-surface">
                  上传品牌 Logo（可选）
                </span>
                <span className="text-[11px] text-on-surface-muted">
                  支持 PNG/JPG/SVG，建议正方形透明底图片
                </span>
              </div>
              <label className="px-3 py-1.5 rounded bg-surface border border-outline text-xs font-medium text-on-surface hover:bg-surface-container cursor-pointer shrink-0">
                选择图片
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {/* 底部提示文字 */}
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-on-surface">
                底部提示文字（可选）
              </span>
              <input
                type="text"
                maxLength={24}
                value={draft.caption}
                onChange={(e) => onChange({ ...draft, caption: e.target.value })}
                placeholder="例如：扫码访问官方网站"
                className="w-full px-3 py-2 rounded bg-surface border border-outline text-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          {/* 右侧实时预览 */}
          <div className="md:col-span-5 flex flex-col items-center gap-3 p-5 rounded-lg bg-surface-low border border-outline sticky top-0">
            <span className="text-xs font-medium text-on-surface-muted">样式实时预览</span>
            <div className="p-3 rounded bg-surface border border-outline shadow-sm flex flex-col items-center gap-2">
              <QrCodeRenderer config={draft} size={176} className="rounded-sm overflow-hidden" />
              {draft.caption.trim() ? (
                <p className="text-xs font-medium text-on-surface text-center">
                  {draft.caption.trim()}
                </p>
              ) : null}
            </div>
            <p className="text-[11px] text-on-surface-muted text-center leading-relaxed">
              开启中心徽标时，系统会自动提升至 Q 级以上容错率，保障手机扫码稳定性。
            </p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-surface-low border-t border-outline">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportPng}
              className="px-3.5 py-2 rounded bg-surface text-on-surface border border-outline text-sm font-medium hover:bg-surface-container transition-colors cursor-pointer"
            >
              导出高清 PNG
            </button>
            <button
              type="button"
              onClick={onExportSvg}
              className="px-3.5 py-2 rounded bg-surface text-on-surface border border-outline text-sm font-medium hover:bg-surface-container transition-colors cursor-pointer"
            >
              导出矢量 SVG
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onChange({ ...DEFAULT_QR_CONFIG, domain: draft.domain })
              }
              className="px-4 py-2 rounded bg-surface text-on-surface border border-outline text-sm font-semibold hover:bg-surface-container transition-colors cursor-pointer"
            >
              恢复默认
            </button>
            <button
              type="button"
              onClick={onApply}
              className="px-5 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-hover transition-colors cursor-pointer"
            >
              应用样式
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
