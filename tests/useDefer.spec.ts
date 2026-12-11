import { effectScope } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDefer } from '../src/utils/useDefer'

/**
 * useDefer 契约测试
 *
 * 旧实现把帧计数放在模块级变量里，且 updateFrame() 在模块加载时因 totalFrame=0
 * 直接退出，导致后续 useDefer 不再调度任何帧；这里锁定实例隔离、逐帧解锁与卸载清理。
 */

describe('useDefer', () => {
  let pending: { id: number; cb: FrameRequestCallback }[]
  let nextRafId: number
  let cancelledIds: number[]

  beforeEach(() => {
    pending = []
    nextRafId = 100
    cancelledIds = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      const id = nextRafId++
      pending.push({ id, cb })
      return id
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      cancelledIds.push(id)
      pending = pending.filter((frame) => frame.id !== id)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function mountDefer(total: number) {
    const scope = effectScope()
    const defer = scope.run(() => useDefer(total))
    if (!defer) throw new Error('useDefer 未返回函数')
    return { defer, stop: () => scope.stop() }
  }

  // 同步触发当前挂起的全部帧回调（快照后执行，允许回调内调度下一帧）
  function flushFrame() {
    const frames = pending
    pending = []
    frames.forEach((frame) => frame.cb(0))
  }

  it('初始时所有任务都未达帧', () => {
    const { defer, stop } = mountDefer(3)
    expect(defer(1)).toBe(false)
    expect(defer(3)).toBe(false)
    stop()
  })

  it('total 为 0 / 负数 / 非有限值时不调度帧，判定恒为 false', () => {
    const zero = mountDefer(0)
    const negative = mountDefer(-3)
    const invalid = mountDefer(Number.NaN)
    // Infinity 是唯一危险的取值：若按数值比较会恒真，rAF 链永不终止
    const infinite = mountDefer(Number.POSITIVE_INFINITY)
    expect(pending).toHaveLength(0)
    flushFrame()
    expect(zero.defer(1)).toBe(false)
    expect(negative.defer(1)).toBe(false)
    expect(invalid.defer(1)).toBe(false)
    expect(infinite.defer(1)).toBe(false)
    zero.stop()
    negative.stop()
    invalid.stop()
    infinite.stop()
  })

  it('每触发一帧解锁一个任务，达到 total 后停止调度', () => {
    const { defer, stop } = mountDefer(3)
    flushFrame()
    expect(defer(1)).toBe(true)
    expect(defer(2)).toBe(false)
    flushFrame()
    expect(defer(2)).toBe(true)
    expect(defer(3)).toBe(false)
    flushFrame()
    expect(defer(3)).toBe(true)
    // 达到 total 后不再调度新帧，也不会解锁超出 total 的任务
    flushFrame()
    expect(defer(4)).toBe(false)
    stop()
  })

  it('作用域停止时取消未执行的帧，之后不再有状态更新', () => {
    const { defer, stop } = mountDefer(2)
    flushFrame()
    expect(defer(1)).toBe(true)
    stop()
    // 未执行的帧已被取消（pending 清空且记录到取消列表）
    expect(cancelledIds.length).toBeGreaterThan(0)
    expect(pending).toHaveLength(0)
    // 停止后 flush 不再产生任何帧回调，状态冻结在停止前
    flushFrame()
    expect(defer(2)).toBe(false)
  })

  it('多个实例的帧计数互不影响', () => {
    const first = mountDefer(2)
    const second = mountDefer(4)

    flushFrame()
    expect(first.defer(1)).toBe(true)
    expect(second.defer(1)).toBe(true)
    flushFrame()
    expect(first.defer(2)).toBe(true)
    expect(second.defer(2)).toBe(true)
    expect(second.defer(3)).toBe(false)

    first.stop()
    second.stop()
  })
})
