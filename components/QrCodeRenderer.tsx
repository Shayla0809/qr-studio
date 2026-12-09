"use client";

import { useEffect, useRef } from "react";
import type QRCodeStyling from "qr-code-styling";
import { buildQrStylingOptions, type QrConfig } from "@/lib/qr-types";

interface QrCodeRendererProps {
  config: QrConfig;
  size: number;
  className?: string;
}

/**
 * 封装 qr-code-styling 的客户端渲染组件。
 * 使用动态 import 避免 Next.js 服务端预渲染阶段访问浏览器 DOM 报错。
 */
export function QrCodeRenderer({ config, size, className }: QrCodeRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function initOrUpdate() {
      const options = buildQrStylingOptions(config, size);

      if (!instanceRef.current) {
        const { default: QRCodeStylingLib } = await import("qr-code-styling");
        if (cancelled || !containerRef.current) return;

        const qr = new QRCodeStylingLib(options);
        instanceRef.current = qr;
        containerRef.current.innerHTML = "";
        qr.append(containerRef.current);
      } else {
        instanceRef.current.update(options);
      }
    }

    initOrUpdate();

    return () => {
      cancelled = true;
    };
  }, [config, size]);

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size }}
      className={className}
      aria-label="生成的域名二维码"
    />
  );
}

/**
 * 导出高清 PNG（若配置了底部提示文字，则自动合成到底部画布中）。
 */
export async function downloadQrPng(config: QrConfig, exportSize = 640): Promise<void> {
  const { default: QRCodeStylingLib } = await import("qr-code-styling");
  const qr = new QRCodeStylingLib({
    ...buildQrStylingOptions(config, exportSize),
    type: "canvas",
  });

  const rawBlob = await qr.getRawData("png");
  if (!rawBlob) {
    throw new Error("无法生成 PNG 数据");
  }

  const blob =
    rawBlob instanceof Blob ? rawBlob : new Blob([new Uint8Array(rawBlob)], { type: "image/png" });
  const trimmedCaption = config.caption.trim();
  const hostSlug = config.domain
    .replace(/^https?:\/\//i, "")
    .replace(/[^a-zA-Z0-9.-]/g, "_");
  const filename = `qrcode-${hostSlug || "domain"}.png`;

  if (!trimmedCaption) {
    triggerBlobDownload(blob, filename);
    return;
  }

  const imgUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImage(imgUrl);
    const canvas = document.createElement("canvas");
    canvas.width = exportSize;
    canvas.height = exportSize + 64;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      triggerBlobDownload(blob, filename);
      return;
    }

    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, exportSize, exportSize);

    ctx.fillStyle = config.fgColor;
    ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(trimmedCaption, exportSize / 2, exportSize + 28);

    const composedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    triggerBlobDownload(composedBlob ?? blob, filename);
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

/**
 * 导出矢量 SVG 文件（适合印刷排版放大不失真）。
 */
export async function downloadQrSvg(config: QrConfig, exportSize = 640): Promise<void> {
  const { default: QRCodeStylingLib } = await import("qr-code-styling");
  const qr = new QRCodeStylingLib({
    ...buildQrStylingOptions(config, exportSize),
    type: "svg",
  });

  const hostSlug = config.domain
    .replace(/^https?:\/\//i, "")
    .replace(/[^a-zA-Z0-9.-]/g, "_");

  await qr.download({
    name: `qrcode-${hostSlug || "domain"}`,
    extension: "svg",
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
