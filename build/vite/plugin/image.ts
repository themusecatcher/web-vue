/**
 * 图片格式转换（构建期把 png/jpg 转成 WebP/AVIF）
 * https://github.com/JonasKruckenberg/imagetools
 *
 * 只处理 src/assets/images 下的 png/jpg/jpeg：
 * - svg 保持矢量、gif 可能带动画、已是 webp/avif 的源文件再转属有损二次编码，三者一律跳过；
 * - public 目录被 vite-imagetools 的 exclude 默认排除，favicon 等按原样拷贝；
 * - 开关在 .env.production，插件只挂到生产构建：开发模式不转码，由 Vite 按原图处理。
 *
 * 目录约定与 getImageUrl（src/utils/index.ts）的 glob 一致，业务侧无需手写 ?format=webp。
 * 注：vite-imagetools v12 的 peer 要求 vite>=8，切到面向 Vite ≤7 的旧构建配置时需降级插件版本。
 */
import type { Plugin } from 'vite'
import { imagetools } from 'vite-imagetools'

/** 参与转换的路径：src/assets/images 下的 png/jpg/jpeg（正则同时对 id 自带的查询串放行） */
const IMAGE_INCLUDE_RE = /[\\/]src[\\/]assets[\\/]images[\\/][^?]+\.(?:png|jpe?g)(?:\?.*)?$/i

export function configImagePlugin(format: 'webp' | 'avif' = 'webp', quality = 82): Plugin[] {
  // env 缺失或写错时回落到默认值，避免把非法指令传给插件（format 非 avif 一律按 webp 处理）
  const targetFormat = format === 'avif' ? 'avif' : 'webp'
  const targetQuality = Math.min(100, Math.max(1, Math.round(quality)))
  return [
    imagetools({
      include: IMAGE_INCLUDE_RE,
      // 命中目录的位图统一转换：import 处不用再写查询参数
      defaultDirectives: new URLSearchParams({
        format: targetFormat,
        quality: String(targetQuality)
      })
    })
  ]
}
