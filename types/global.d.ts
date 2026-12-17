import type {
  ComponentRenderProxy,
  VNode,
  VNodeChild,
  ComponentPublicInstance,
  FunctionalComponent,
  PropType as VuePropType
} from 'vue'
import type { MessageApi } from 'vue-amazing-ui'

declare global {
  const __APP_INFO__: {
    pkg: {
      name: string
      version: string
      dependencies: Recordable<string>
      devDependencies: Recordable<string>
    }
    lastBuildTime: string
  }
  // vue-amazing-ui 命令式 api，由 App.vue 中 <va-message-provider> 的 ready 事件挂载，
  // 供 axios 拦截器等 setup 外的场景调用；应用卸载后移除，故为可选
  // （Modal / Dialog / Notification / LoadingBar 目前无 setup 外调用方，需要时在组件内用各自的 useXxx()）
  interface Window {
    $message?: MessageApi
  }

  // vue
  declare type PropType<T> = VuePropType<T>
  declare type VueNode = VNodeChild | JSX.Element

  export type Writable<T> = {
    -readonly [P in keyof T]: T[P]
  }

  declare type Nullable<T> = T | null
  declare type NonNullable<T> = T extends null | undefined ? never : T
  declare type Recordable<T = any> = Record<string, T>
  declare type ReadonlyRecordable<T = any> = {
    readonly [key: string]: T
  }
  declare type Indexable<T = any> = {
    [key: string]: T
  }
  declare type DeepPartial<T> = {
    [P in keyof T]?: DeepPartial<T[P]>
  }
  declare type TimeoutHandle = ReturnType<typeof setTimeout>
  declare type IntervalHandle = ReturnType<typeof setInterval>

  declare interface ChangeEvent extends Event {
    target: HTMLInputElement
  }

  declare interface WheelEvent {
    path?: EventTarget[]
  }
  // 收敛 import.meta.env 的具体键类型（与 vite/client 的索引签名合并，保留自动补全）；
  // 空扩展接口为有意的接口合并模式，仅为挂载 ViteEnv 键类型
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ImportMetaEnv extends ViteEnv {}

  declare interface ViteEnv {
    // 应用信息
    VITE_GLOB_APP_TITLE: string
    VITE_GLOB_APP_SHORT_NAME: string

    // 服务与路径
    VITE_PUBLIC_PATH: string
    // 仅开发模式定义（vite.config.ts 的 server 配置消费）
    VITE_PORT?: number
    VITE_PROXY?: [string, string][]

    // 插件开关：仅部分 mode 定义，未定义即视为关闭。
    // 例外：VITE_IMAGE_FORMAT / VITE_IMAGE_QUALITY 仅在 VITE_USE_IMAGETOOLS 开启时读取，未定义分别回落 webp / 82
    // 仅 production/analyze 定义
    VITE_USE_CDN?: boolean
    // 注：运行时支持逗号组合（如 'gzip,brotli' 同时输出两种压缩产物），此处类型仅约束常规单值写法
    VITE_BUILD_COMPRESS?: 'gzip' | 'brotli' | 'none'
    VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE?: boolean
    // 构建期图片转码（production/analyze 定义，development 未定义即不转码）
    VITE_USE_IMAGETOOLS?: boolean
    VITE_IMAGE_FORMAT?: 'webp' | 'avif'
    // 有损压缩质量 1-100（wrapperEnv 会转成 number）
    VITE_IMAGE_QUALITY?: number
    // 仅开发模式定义
    VITE_ENABLE_INSPECT?: boolean
    // development 为 true，production/analyze 为 false
    VITE_USE_MOCK?: boolean
    // 仅 analyze 定义
    VITE_ENABLE_ANALYZE?: boolean

    // 运行时全局配置（app.config.js 注入，见 utils/env.ts getAppEnvConfig）
    VITE_GLOB_API_URL: string
    VITE_GLOB_API_URL_PREFIX?: string
    VITE_GLOB_UPLOAD_URL?: string
    VITE_GLOB_IMG_URL?: string
  }

  declare function parseInt(s: string | number, radix?: number): number

  declare function parseFloat(string: string | number): number

  namespace JSX {
    // tslint:disable no-empty-interface
    type Element = VNode
    // tslint:disable no-empty-interface
    type ElementClass = ComponentRenderProxy
    interface ElementAttributesProperty {
      $props: any
    }
    interface IntrinsicElements {
      [elem: string]: any
    }
    interface IntrinsicAttributes {
      [elem: string]: any
    }
  }
}

declare module 'vue' {
  export type JSXComponent<Props = any> = { new (): ComponentPublicInstance<Props> } | FunctionalComponent<Props>
}
