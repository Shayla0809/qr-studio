import type {
  CornerDotType,
  CornerSquareType,
  DotType,
  ErrorCorrectionLevel,
  Options,
} from "qr-code-styling";

export type QrDotStyle = Extract<DotType, "square" | "rounded" | "dots" | "classy-rounded">;
export type QrCornerStyle = Extract<CornerSquareType, "square" | "extra-rounded" | "dot">;
export type QrCenterIconType = "none" | "link" | "shield" | "star" | "custom";

export interface QrConfig {
  domain: string;
  fgColor: string;
  bgColor: string;
  dotStyle: QrDotStyle;
  cornerStyle: QrCornerStyle;
  centerIcon: QrCenterIconType;
  customLogoUrl: string;
  ecc: ErrorCorrectionLevel;
  caption: string;
}

export const DEFAULT_QR_CONFIG: QrConfig = {
  domain: "https://studio.qrmaker.cn",
  fgColor: "#006948",
  bgColor: "#FFFFFF",
  dotStyle: "rounded",
  cornerStyle: "extra-rounded",
  centerIcon: "none",
  customLogoUrl: "",
  ecc: "M",
  caption: "",
};

export const SAMPLE_DOMAINS = [
  "studio.qrmaker.cn",
  "menu.kafei.cn/table-08",
  "docs.devcraft.io",
];

export const COLOR_PRESETS = [
  { label: "翠绿", fg: "#006948", bg: "#FFFFFF" },
  { label: "深墨", fg: "#0F172A", bg: "#FFFFFF" },
  { label: "赤陶", fg: "#9B3E3B", bg: "#FFFFFF" },
  { label: "浅翠纸", fg: "#171D19", bg: "#EFF5EF" },
] as const;

export const DOT_STYLE_OPTIONS: { value: QrDotStyle; label: string }[] = [
  { value: "square", label: "经典直角" },
  { value: "rounded", label: "圆润方块" },
  { value: "dots", label: "灵动圆点" },
  { value: "classy-rounded", label: "优雅菱格" },
];

export const CORNER_STYLE_OPTIONS: { value: QrCornerStyle; label: string }[] = [
  { value: "square", label: "直角码眼" },
  { value: "extra-rounded", label: "圆角码眼" },
  { value: "dot", label: "圆点码眼" },
];

/**
 * 将用户输入规范化为合法的 http/https 网址。
 */
export function normalizeDomain(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * 为预设中心徽标生成与当前配色一致的矢量 SVG Data URL。
 */
export function buildCenterIconDataUrl(
  icon: Exclude<QrCenterIconType, "none" | "custom">,
  fgColor: string,
  bgColor: string,
): string {
  const innerPath =
    icon === "link"
      ? `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" fill="none" stroke="${bgColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" fill="none" stroke="${bgColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : icon === "shield"
        ? `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke="${bgColor}" stroke-width="2.2" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" fill="none" stroke="${bgColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${bgColor}" stroke="${bgColor}" stroke-width="1.5" stroke-linejoin="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect x="4" y="4" width="88" height="88" rx="20" fill="${fgColor}"/><g transform="translate(24 24) scale(2)">${innerPath}</g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * 将应用配置转换为 qr-code-styling 所需的完整参数对象。
 */
export function buildQrStylingOptions(config: QrConfig, size: number): Partial<Options> {
  const hasImage =
    config.centerIcon === "custom"
      ? Boolean(config.customLogoUrl)
      : config.centerIcon !== "none";

  const effectiveEcc: ErrorCorrectionLevel =
    hasImage && (config.ecc === "L" || config.ecc === "M") ? "Q" : config.ecc;

  const cornerDotType: CornerDotType =
    config.cornerStyle === "dot" ? "dot" : "square";

  const image =
    config.centerIcon === "custom"
      ? config.customLogoUrl || undefined
      : config.centerIcon !== "none"
        ? buildCenterIconDataUrl(config.centerIcon, config.fgColor, config.bgColor)
        : undefined;

  return {
    width: size,
    height: size,
    type: "svg",
    data: config.domain || DEFAULT_QR_CONFIG.domain,
    margin: Math.max(8, Math.round(size * 0.04)),
    image,
    qrOptions: {
      errorCorrectionLevel: effectiveEcc,
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.36,
      margin: 4,
      crossOrigin: "anonymous",
    },
    dotsOptions: {
      type: config.dotStyle,
      color: config.fgColor,
    },
    cornersSquareOptions: {
      type: config.cornerStyle,
      color: config.fgColor,
    },
    cornersDotOptions: {
      type: cornerDotType,
      color: config.fgColor,
    },
    backgroundOptions: {
      color: config.bgColor,
    },
  };
}
