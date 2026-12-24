# web-vue

_基于 `vue@^3.5.47` + `typescript@^6.0.3` + `vite@^8.4.2` + `sass/less` 开发的模板项目_

## References

- [Vue3 文档](https://cn.vuejs.org/guide/introduction)
- [Vue Amazing UI 组件库](https://themusecatcher.github.io/vue-amazing-ui/)
- [Ant Design Vue 4](https://next.antdv.com/docs/vue/introduce-cn)

## Features

- 支持配置是否允许指定 `modules` 在生产环境中使用 `CDN` 引入
- 支持设置打包构建时是否启用 `gzip` 压缩或 `brotli` 压缩
- 支持构建期把 `src/assets/images` 下的图片自动转成 `WebP`（`.env.production` 中一键开关；切旧构建配置需降级 `vite`、`vite-imagetools`、`vite-plugin-inspect`，完整清单见 `build/vite/plugin/index.ts` 头部）
- 内置 `API` 与组件自动按需导入（`unplugin-auto-import` / `unplugin-vue-components`）
- 开箱即用，不墨迹

## Requirements

- Node `^22.12.0 || >=24.0.0`
- pnpm `>=11`

## Project Setup

```sh
pnpm install
```

## Compile and Hot-Reload for Development

```sh
pnpm dev
```

## Format Files

```sh
pnpm format
```

## Format, Type-Check, Compile and Minify for Production

```sh
pnpm build
```

## Preview on Local Host

```sh
pnpm preview
```

## Dependency Analysis

```sh
pnpm analyze
```

## Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```

## Type Check

```sh
pnpm type-check
```

## Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test
```

Use `pnpm test:watch` for watch mode. Test files live in `tests/**/*.spec.ts`.

## Run All Checks

Lint, format and type checks in one pass:

```sh
pnpm check
```
