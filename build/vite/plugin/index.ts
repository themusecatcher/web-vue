/**
 * Vite 插件集合
 *
 * 【Vite 8 / Vite 7 切换说明】
 * 当前默认 Vite 8（Rolldown），只使用 Vite 8 时无需额外处理；切回 Vite ≤7 时需同时完成以下三步：
 * 1. 降级依赖：`pnpm add -D vite@^7.3.8 vite-imagetools@10.0.1 vite-plugin-inspect@^11.4.1`
 *    - vite-imagetools 11.x/12.x 的 peer 仅支持 vite >=8（.env.production / .env.analyze 默认开启 VITE_USE_IMAGETOOLS）
 *    - vite-plugin-inspect 12.x 的 peer 仅支持 vite ^8.0.0-0（.env.development 默认开启 VITE_ENABLE_INSPECT）
 * 2. 切换构建配置：vite.config.ts 中 createBuildConfig(isBuild, 'new') 的 'new' 改为 'old'
 *    （config-new.ts 的 rolldownOptions / codeSplitting / minify:'oxc' 为 Vite 8 专属）
 * 3. 其余插件均同时兼容 Vite 7/8，无需改动：@vitejs/plugin-vue、vite-plugin-vue-devtools、
 *    vite-svg-loader、unplugin-auto-import、unplugin-vue-components、vite-plugin-compression2、
 *    vite-plugin-mock、rollup-plugin-visualizer、vitest；两个老插件的风险说明见各自文件头：
 *    - vite-plugin-html（./html.ts）
 *    - vite-plugin-cdn-import（./cdn.ts）
 */
import type { Plugin, PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import svgLoader from 'vite-svg-loader'
import VueDevTools from 'vite-plugin-vue-devtools'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import { VueAmazingUIResolver } from 'vue-amazing-ui'

import { configCDNImportPlugin } from './cdn.ts'
import { configCompressPlugin } from './compress.ts'
import { configHtmlPlugin } from './html.ts'
import { configImagePlugin } from './image.ts'
import { configInspectPlugin } from './inspect.ts'
import { configMockPlugin } from './mock.ts'
import { configVisualizerPlugin } from './visualizer.ts'

export function createVitePlugins(viteEnv: ViteEnv, isBuild: boolean) {
  const {
    VITE_USE_CDN,
    VITE_BUILD_COMPRESS,
    VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE,
    VITE_USE_IMAGETOOLS,
    VITE_IMAGE_FORMAT,
    VITE_IMAGE_QUALITY,
    VITE_ENABLE_INSPECT,
    VITE_USE_MOCK,
    VITE_ENABLE_ANALYZE
  } = viteEnv

  const vitePlugins: (Plugin | Plugin[] | PluginOption | PluginOption[])[] = [
    vue(),
    svgLoader({
      // 用于支持在项目中以 Component 的形式引入使用 SVG 文件
      defaultImport: 'component'
    }),
    VueDevTools({
      // https://devtools.vuejs.org
      // https://github.com/yyx990803/launch-editor?tab=readme-ov-file#supported-editors
      launchEditor: 'cursor' // code【VSCode】 | cursor【Cursor】 ...
    }),
    // unplugin-auto-import 自动按需导入项目自定义的 API 和第三方依赖的 API
    AutoImport({
      // https://github.com/unplugin/unplugin-auto-import
      // dts: true, // AutoImport 生成的配置文件，默认 在根目录下 auto-imports.d.ts
      dirs: [
        'src/apis/**', // 递归扫描 apis 目录
        'src/utils/*.ts' // 扫描 utils 目录的顶级文件
      ],
      imports: ['vue', 'vue-router', 'pinia'],
      eslintrc: {
        enabled: true, // 默认 false, true 启用。生成一次就可以，为避免每次工程启动都生成，一旦生成配置文件之后，可以把 enable 关掉
        filepath: './.eslintrc-auto-import.json', // 生成 json 文件,可以不配置该项，默认就是将生成在根目录
        globalsPropValue: true
      }
    }),
    // unplugin-vue-components 自动按需引入项目自定义组件和组件库的组件
    Components({
      // https://github.com/unplugin/unplugin-vue-components
      // dts: true, // Components 生成的配置文件，默认 在根目录下 components.d.ts
      dirs: ['src/components'], // 配置需要默认导入的自定义组件文件夹，该文件夹下的所有组件都会自动 import
      deep: true, // 深度扫描，默认 false
      resolvers: [
        AntDesignVueResolver({
          importStyle: false // css in js
        }),
        // auto import components from VueAmazingUI
        VueAmazingUIResolver({
          cjs: false // whether use commonjs build, default false
        })
      ]
    })
  ]

  // vite-plugin-cdn-import
  if (VITE_USE_CDN) {
    vitePlugins.push(configCDNImportPlugin())
  }

  // vite-plugin-compression
  if (isBuild) {
    vitePlugins.push(configCompressPlugin(VITE_BUILD_COMPRESS, VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE))
  }

  // vite-plugin-html（必需链路：注入 app.config.js 运行时配置与 index.html 压缩，故不设开关）
  vitePlugins.push(configHtmlPlugin(viteEnv, isBuild))

  // vite-imagetools（src/assets/images 下的 png/jpg 转 WebP/AVIF）
  // 用 isBuild 硬约束：开关误写进 .env 基文件时，开发模式也不会被转码拖慢
  if (isBuild && VITE_USE_IMAGETOOLS) {
    vitePlugins.push(configImagePlugin(VITE_IMAGE_FORMAT, VITE_IMAGE_QUALITY))
  }

  // vite-plugin-inspect（仅 dev 模式启用，防止误配置将调试插件带入生产构建）
  if (!isBuild && VITE_ENABLE_INSPECT) {
    vitePlugins.push(configInspectPlugin())
  }

  // vite-plugin-mock
  if (VITE_USE_MOCK) {
    vitePlugins.push(configMockPlugin())
  }

  // rollup-plugin-visualizer
  if (VITE_ENABLE_ANALYZE) {
    vitePlugins.push(configVisualizerPlugin())
  }

  return vitePlugins
}
