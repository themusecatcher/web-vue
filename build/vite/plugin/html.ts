/**
 * Plugin to minimize and use ejs template syntax in index.html.
 * https://github.com/anncwb/vite-plugin-html
 *
 * 兼容性与风险（Vite 8 / Vite 7）：
 * - 本插件 3.2.2（2024-01 后未更新）未针对 Vite 8 发布显式适配；当前用法（默认根目录
 *   index.html、无 pages 配置）走其 ignoreDirs 分支，config 钩子返回 undefined，不涉及
 *   `rollupOptions` 兼容代理；仅在使用 MPA/pages 或子目录模板时才会返回 `build.rollupOptions.input`；
 * - 当前 transformIndexHtml + inject + minify 用法在 Vite 8 生产构建实测正常；
 * - 风险：属停更插件，所用 transformIndexHtml / configureServer / closeBundle 钩子若在未来
 *   Vite 版本行为调整可能失效，升级 Vite 大版本时需优先复查（确认 app.config.js 注入仍早于
 *   应用入口）；新增 pages/子目录模板时需额外确认 `rollupOptions.input` 的兼容性；
 * - Vite 7（Rollup）下无版本专属用法，代码无需调整（未实际降级验证，切回时建议构建验证一次）。
 */
import { type PluginOption } from 'vite'
import { createHtmlPlugin } from 'vite-plugin-html'

// export function configHtmlPlugin(isBuild: boolean): PluginOption {
//   const htmlPlugin: PluginOption[] = createHtmlPlugin({
//     minify: isBuild
//   })
//   return htmlPlugin
// }

import pkg from '../../../package.json' with { type: 'json' }
import { GLOB_CONFIG_FILE_NAME } from '../../constant.ts'

export function configHtmlPlugin(env: ViteEnv, isBuild: boolean) {
  const { VITE_GLOB_APP_TITLE, VITE_PUBLIC_PATH } = env

  const path = VITE_PUBLIC_PATH.endsWith('/') ? VITE_PUBLIC_PATH : `${VITE_PUBLIC_PATH}/`

  const getAppConfigSrc = () => {
    return `${path || '/'}${GLOB_CONFIG_FILE_NAME}?v=${pkg.version}-${new Date().getTime()}`
  }
  const htmlPlugin: PluginOption[] = createHtmlPlugin({
    minify: isBuild,
    inject: {
      // Inject data into ejs template
      data: {
        title: VITE_GLOB_APP_TITLE
      },
      // Embed the generated app.config.js file
      tags: isBuild
        ? [
            {
              tag: 'script',
              attrs: {
                // type="module"：消除 Vite 8 对无 type script 的 "can't be bundled" 警告。
                // 执行顺序安全：该标签注入在 <head> 最前（早于 Vite 入口 module script），模块脚本按文档顺序 defer 执行，配置仍先于应用入口就绪。
                type: 'module',
                src: getAppConfigSrc()
              }
            }
          ]
        : []
    }
  })
  return htmlPlugin
}
