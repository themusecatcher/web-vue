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
  // vue-amazing-ui 命令式 api，由 App.vue 中 <MessageProvider> 的 ready 事件挂载，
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
  interface ImportMetaEnv extends ViteEnv {
    __: unknown
  }

  declare interface ViteEnv {
    // 应用信息
    VITE_GLOB_APP_TITLE: string
    VITE_GLOB_APP_SHORT_NAME: string

    // 服务与路径
    VITE_PORT: number
    VITE_PUBLIC_PATH: string
    VITE_PROXY: [string, string][]

    // 插件开关
    VITE_USE_CDN: boolean
    VITE_BUILD_COMPRESS: 'gzip' | 'brotli' | 'none'
    VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE: boolean
    VITE_USE_IMAGETOOLS: boolean
    VITE_IMAGE_FORMAT: 'webp' | 'avif'
    VITE_IMAGE_QUALITY: number
    VITE_ENABLE_INSPECT: boolean
    VITE_USE_MOCK: boolean
    VITE_ENABLE_ANALYZE: boolean

    // 预留：当前模板未实现对应能力
    VITE_USE_PWA: boolean
    VITE_LEGACY: boolean
    VITE_GENERATE_UI: string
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
