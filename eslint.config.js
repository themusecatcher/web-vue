import js from '@eslint/js' // ESLint 官方推荐的 JavaScript 基础规则
import globals from 'globals' // 提供浏览器等环境的全局变量定义
import pluginVue from 'eslint-plugin-vue' // 专为 Vue 设计的代码质量检查工具
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript' // 为 Vue + TypeScript 项目提供开箱即用的 ESLint 规则
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting' // 解决 ESLint 和 Prettier 的规则冲突

// To allow more languages other than `ts` in `.vue` files, uncomment the following lines:
// import { configureVueProject } from '@vue/eslint-config-typescript'
// configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,cjs,ts,mts,tsx,vue}']
  },

  {
    name: 'app/files-to-ignore',
    // public/ 下只有 app.config.js 占位文件，构建时由 postBuild 覆盖，无需检查
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**', 'public/**']
  },

  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended, // 包含 Vue 官方推荐的 TypeScript 编码规则

  // 纯 JS 文件（eslint/commitlint 等配置与后续新增的 .js 源码）：基础推荐规则 + 浏览器/Node 全局变量
  {
    name: 'app/js',
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      ...js.configs.recommended.rules,
      // vueTsConfigs 会把 TypeScript 版规则全局注入，JS 文件统一交给基础规则，避免重复报告
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      // 以 _ 开头的参数表示有意保留
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // 保留短路与三元写法，只拦截真正无副作用的表达式
      'no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }]
    }
  },

  skipFormatting, // 关闭所有与 Prettier 冲突的 ESLint 规则 (必须放在后面，确保正确覆盖冲突规则，否则无效)

  // 添加自定义规则（仅作用于 TS / Vue 文件，JS 由 app/js 块负责，避免重复报告）
  {
    name: 'custom-eslint-rules',
    files: ['**/*.{ts,mts,tsx,vue}'],
    rules: {
      // any 不中断检查（存量 http 层仍有使用），但保持可见以约束新增代码
      '@typescript-eslint/no-explicit-any': 'warn',
      // tsconfig 未开启 noUnusedLocals，本规则是未使用变量/导入的唯一兜底；以 _ 开头的参数表示有意保留
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // 保留短路与三元写法（http 层惯用 `cond && fn()`），只拦截真正无副作用的表达式
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }]
    }
  }
)
