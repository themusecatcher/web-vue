/**
 * import cdn dependencies
 * https://github.com/MMF-FE/vite-plugin-cdn-import
 *
 * 兼容性与风险（Vite 8 / Vite 7）：
 * - 本插件 1.0.1（2024-04 后未更新）未声明 vite peer，开发时仅针对 Vite 5 验证；
 * - 其 config 钩子通过 Vite 8 已弃用的 `build.rollupOptions.plugins` 注入
 *   rollup-plugin-external-globals（peer 只声明 rollup，不含 rolldown），
 *   在 Vite 8 下依赖 `rollupOptions`→`rolldownOptions` 兼容代理与 Rolldown
 *   对 `this.parse` 的插件兼容层才能生效（已实测 VITE_USE_CDN=true 生产构建可用）；
 * - 风险：未来 Vite 若移除 `rollupOptions` 别名或收紧 Rollup 兼容层，本插件会先失效，
 *   升级 Vite 大版本时需单独用 VITE_USE_CDN=true 做一次构建验证；
 * - Vite 7（Rollup）下走原生 `rollupOptions`，代码无需调整（未实际降级验证，切回时建议构建验证一次）。
 */
import { type PluginOption } from 'vite'
import cdn from 'vite-plugin-cdn-import'

export function configCDNImportPlugin(): PluginOption {
  return cdn({
    modules: [
      'vue',
      'vue-router',
      'axios'
      // {
      //   name: 'vue',
      //   var: 'Vue',
      //   path: 'https://cdn.jsdelivr.net/npm/vue@latest/dist/vue.global.min.js',
      // },
      // {
      //   name: 'axios',
      //   var: 'axios',
      //   path: 'https://cdn.jsdelivr.net/npm/axios@latest/dist/axios.min.js'
      // }
    ] // 预制依赖：react react-dom react-router-dom antd vue vue2 vue-router vue-router@3 moment dayjs axios lodash
  })
}
