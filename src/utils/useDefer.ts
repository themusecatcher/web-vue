/**
 * useDefer —— 逐帧解锁渲染（分步加载，削掉首屏白屏与长任务）
 *
 * 把「一次渲染上百条列表 / 一批重组件」拆成 N 份：每帧解锁 1 份，`defer(n)` 为 true 时才渲染第 n 份。
 * 第 1 份在首帧出现，N 份约耗时 N/60 秒（60fps 下）。
 *
 * 关键点：
 * - 返回的是**判定函数**而不是响应式值。必须在模板 / computed / watch 里调用才会建立依赖；
 *   先存成普通变量再读，不会随帧更新。
 * - 帧计数是每个实例独立的（旧实现用模块级变量，多实例互相覆盖且模块加载后不再调度）。
 * - 组件卸载或 effectScope 停止时自动取消未执行的帧，不会泄漏。
 * - `total` 会规范化为非负整数：小数截断，0 / 负数 / NaN / Infinity 一律按 0 处理，此时判定恒为 false。
 *
 * 清理为什么用 onScopeDispose 而不是 onUnmounted：onUnmounted 只认组件实例，
 * 在 effectScope()、Pinia store 等非组件环境里会告警且回调永不执行（帧循环泄漏）；
 * onScopeDispose 在组件卸载时同样随组件作用域停止，组件场景表现一致，且额外覆盖非组件场景。
 *
 * @param {number} total 需要逐帧解锁的份数（通常等于列表条数）；每帧一份，故也等于总帧数，建议 <= 60
 * @returns {(n: number) => boolean} 判定函数：第 n 份可渲染时返回 true（`defer(0)` 恒为 true）
 *
 * @example 长列表：首屏只渲染前几条，其余每帧补一条
 * ```vue
 * <script setup lang="ts">
 * const list = ref<Item[]>([])
 * const defer = useDefer(list.value.length)
 * </script>
 *
 * <template>
 *   <template v-for="(item, index) in list" :key="item.id">
 *     <ListItem v-if="defer(index + 1)" :data="item" />
 *   </template>
 * </template>
 * ```
 *
 * @example 重组件：错峰挂载图表 / 地图 / 富文本
 * ```vue
 * <script setup lang="ts">
 * const defer = useDefer(20)
 * </script>
 *
 * <template>
 *   <HeavyChart v-if="defer(1)" />  <!-- 首帧 -->
 *   <HeavyChart v-if="defer(5)" />  <!-- 第 5 帧 -->
 *   <HeavyChart v-if="defer(20)" /> <!-- 第 20 帧，约 0.33s @60fps -->
 * </template>
 * ```
 *
 * @example 非组件环境（effectScope / Pinia store）：停止作用域即自动清理
 * ```ts
 * const scope = effectScope()
 * const defer = scope.run(() => useDefer(10))!
 * scope.stop() // 取消未执行的帧；defer 冻结在停止前的进度，不再触发更新
 * ```
 */

import { getCurrentScope, onScopeDispose, ref } from 'vue'

export function useDefer(total: number): (n: number) => boolean {
  // 目标帧数（= 份数）：小数截断，NaN / Infinity / 负数一律按 0 处理
  const frames = Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0
  // 已解锁份数；用 ref 让模板在每次解锁后重渲染
  const unlockedFrames = ref(0)
  let frameId = 0

  // 每帧解锁一份，解锁完最后一份即停止调度（frameId = 0 表示当前没有存活帧）
  function advanceFrame() {
    unlockedFrames.value = Math.min(unlockedFrames.value + 1, frames)
    frameId = unlockedFrames.value < frames ? requestAnimationFrame(advanceFrame) : 0
  }

  // 卸载 / 作用域停止时取消未执行的帧（frameId 为 0 时 cancelAnimationFrame 是空操作）
  if (getCurrentScope()) {
    onScopeDispose(() => {
      cancelAnimationFrame(frameId)
      frameId = 0
    })
  }

  if (frames > 0) frameId = requestAnimationFrame(advanceFrame)

  return function defer(n: number) {
    return unlockedFrames.value >= n
  }
}
