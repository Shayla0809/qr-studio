"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import {
  DEFAULT_QR_CONFIG,
  SAMPLE_DOMAINS,
  normalizeDomain,
  type QrConfig,
} from "@/lib/qr-types";
import {
  QrCodeRenderer,
  downloadQrPng,
  downloadQrSvg,
} from "@/components/QrCodeRenderer";
import { BeautifyModal } from "@/components/BeautifyModal";

/**
 * 码匠 QRStudio 主工作台：还原 Stitch 视觉规范，并接入 qr-code-styling 引擎。
 */
export function QrStudioWorkbench() {
  const [applied, setApplied] = useState<QrConfig>(DEFAULT_QR_CONFIG);
  const [draft, setDraft] = useState<QrConfig>(DEFAULT_QR_CONFIG);
  const [domainInput, setDomainInput] = useState(DEFAULT_QR_CONFIG.domain);
  const [domainError, setDomainError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeDomain(domainInput);
    if (!normalized || !normalized.includes(".")) {
      setDomainError(true);
      return;
    }
    setDomainError(false);
    setDomainInput(normalized);
    setApplied((prev) => ({ ...prev, domain: normalized }));
    showToast("已生成最新域名二维码");
  };

  const handleSampleClick = (sample: string) => {
    const normalized = normalizeDomain(sample);
    setDomainInput(normalized);
    setDomainError(false);
    setApplied((prev) => ({ ...prev, domain: normalized }));
  };

  const handleDownloadPng = async () => {
    try {
      await downloadQrPng(applied, 640);
      showToast("已保存高清二维码 PNG");
    } catch {
      showToast("导出 PNG 失败，请重试");
    }
  };

  const handleExportPngFromModal = async () => {
    try {
      await downloadQrPng(draft, 640);
      showToast("已保存高清二维码 PNG");
    } catch {
      showToast("导出 PNG 失败，请重试");
    }
  };

  const handleExportSvg = async () => {
    try {
      await downloadQrSvg(draft, 640);
      showToast("已保存矢量二维码 SVG");
    } catch {
      showToast("导出 SVG 失败，请重试");
    }
  };

  const openBeautify = () => {
    setDraft(applied);
    setModalOpen(true);
  };

  const applyBeautify = () => {
    setApplied(draft);
    setModalOpen(false);
    showToast("已应用二维码美化样式");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航栏 */}
      <header className="w-full border-b border-outline bg-surface">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <a
            href="#"
            className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
                <path d="M14 14h3v3h-3zM17 17h4v4h-4zM14 20h3" />
              </svg>
            </span>
            <span className="text-xl font-bold tracking-tight text-on-surface">
              码匠 QRStudio
            </span>
          </a>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-low border border-outline text-on-surface-muted text-xs font-medium">
            <svg className="w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>无需登录 · 本地即时生成</span>
          </span>
        </div>
      </header>

      {/* 主体工作台 */}
      <main className="flex-1">
        <section className="w-full py-12 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* 左侧：标题 + 域名输入表单 */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-on-surface leading-tight">
                    输入域名，即刻生成高清二维码
                  </h1>
                  <p className="text-base text-on-surface-muted max-w-prose leading-relaxed">
                    打开网页即可使用，无需注册或登录。在左侧输入您的网站域名并点击生成，右侧实时预览二维码，支持自由美化配色与码点风格，点击下载直接保存高清图片。
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-4 p-6 rounded-lg bg-surface border border-outline shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                    <label className="flex flex-col gap-2 flex-1">
                      <span className="text-sm font-semibold text-on-surface">
                        目标域名或网址
                      </span>
                      <div className="relative flex items-center">
                        <svg
                          aria-hidden="true"
                          className="w-5 h-5 absolute left-3.5 text-on-surface-muted pointer-events-none"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
                        </svg>
                        <input
                          type="url"
                          value={domainInput}
                          onChange={(e) => setDomainInput(e.target.value)}
                          placeholder="输入域名，例如 studio.qrmaker.cn"
                          inputMode="url"
                          aria-invalid={domainError}
                          className="w-full pl-11 pr-4 py-3 rounded bg-surface border border-outline font-mono text-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors"
                        />
                      </div>
                    </label>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary text-sm font-semibold whitespace-nowrap hover:bg-primary-hover active:scale-95 transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                      <span>生成二维码</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-on-surface-muted">
                      自动补全 https:// 协议，支持任意顶级域名与子路径
                    </span>
                    {domainError ? (
                      <span role="alert" className="text-xs font-medium text-error">
                        请输入有效的域名或网址
                      </span>
                    ) : null}
                  </div>

                  {/* 常用示例 */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-outline">
                    <span className="text-xs text-on-surface-muted">常用示例：</span>
                    {SAMPLE_DOMAINS.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => handleSampleClick(sample)}
                        className="px-3 py-1 rounded bg-surface-low text-on-surface font-mono text-xs border border-outline hover:bg-surface-container transition-colors cursor-pointer"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </form>
              </div>

              {/* 右侧：二维码预览与下载/美化操作 */}
              <div className="lg:col-span-5">
                <article className="flex flex-col gap-5 p-6 rounded-lg bg-surface border border-outline shadow-sm">
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
                      <h2 className="font-mono text-sm text-on-surface truncate">
                        {applied.domain}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-on-surface-muted shrink-0 tabular-nums">
                      容错 {applied.ecc} · 640px
                    </span>
                  </header>

                  <div className="flex flex-col items-center justify-center gap-3 p-6 rounded bg-surface-low border border-outline">
                    <div className="p-4 rounded-md bg-surface shadow-sm border border-outline flex flex-col items-center gap-2">
                      <QrCodeRenderer
                        config={applied}
                        size={240}
                        className="rounded-sm overflow-hidden"
                      />
                      {applied.caption.trim() ? (
                        <p className="text-xs font-medium text-on-surface text-center">
                          {applied.caption.trim()}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <footer className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-ink text-on-ink text-sm font-semibold hover:bg-primary active:scale-95 transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                      </svg>
                      <span>下载保存 PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={openBeautify}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-surface text-on-surface border border-outline text-sm font-semibold hover:bg-surface-low active:scale-95 transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                      </svg>
                      <span>美化二维码</span>
                    </button>
                  </footer>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* 应用场景说明区块 */}
        <section className="w-full py-10 border-t border-outline bg-surface">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-on-surface">
                适配真实印刷与线上分发场景
              </h2>
              <p className="text-sm text-on-surface-muted">
                导出高分辨率 PNG 位图与矢量 SVG，保持边缘锐利与高容错识别率。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="h-full flex flex-col gap-3 p-6 rounded-lg bg-surface-low border border-outline">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-primary">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-on-surface">
                  门店桌贴与点单立牌
                </h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  选择「H 级 30% 容错」并搭配中心徽标，即使台卡反光或轻微磨损也能快速扫码直达。
                </p>
              </article>

              <article className="h-full flex flex-col gap-3 p-6 rounded-lg bg-surface-low border border-outline">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-primary">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="18" x="3" y="4" rx="2" />
                    <circle cx="12" cy="10" r="2" />
                    <path d="M8 16a4 4 0 0 1 8 0" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-on-surface">
                  个人名片与作品集官网
                </h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  自定义品牌前景色与圆润码点风格，搭配底部短文案提示，与纸质名片视觉浑然一体。
                </p>
              </article>

              <article className="h-full flex flex-col gap-3 p-6 rounded-lg bg-surface-low border border-outline">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-primary">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-on-surface">
                  线下海报与活动物料
                </h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  输出 640px 清晰画布与 SVG 矢量图，支持随时调整码眼圆角，直接下载用于海报排版。
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* 底部栏 */}
      <footer className="w-full border-t border-outline bg-surface-low">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-muted">
          <span>码匠 QRStudio · 免登录域名二维码工具</span>
          <span>所有二维码均在浏览器本地渲染生成，不上传任何域名或访问记录</span>
        </div>
      </footer>

      {/* Toast 提示 */}
      {toastMsg ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded bg-ink text-on-ink shadow-lg text-sm font-semibold"
        >
          <svg className="w-4 h-4 text-inverse-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 6 9 17l-5-5" />
          </svg>
          <span>{toastMsg}</span>
        </div>
      ) : null}

      {/* 美化弹窗 */}
      <BeautifyModal
        open={modalOpen}
        draft={draft}
        onChange={setDraft}
        onClose={() => setModalOpen(false)}
        onApply={applyBeautify}
        onExportPng={handleExportPngFromModal}
        onExportSvg={handleExportSvg}
      />
    </div>
  );
}
