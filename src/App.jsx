import { useRef, useEffect, useCallback } from 'react'
import gsap from 'gsap'
import './App.css'
import Slide from './components/Slide'

const SLIDES_DATA = [
  { id: 1, title: 'Slide 1', subtitle: '第一个滑块', hint: '向下滚动继续' },
  { id: 2, title: 'Slide 2', subtitle: '第二个滑块', hint: '向下滚动继续' },
  { id: 3, title: 'Slide 3', subtitle: '第三个滑块', hint: '向下滚动继续' },
  { id: 4, title: 'Slide 4', subtitle: '最后一个滑块', hint: '完成！' }
]

function App() {
  const sectionsRef = useRef([])
  const outerWrappersRef = useRef([])
  const innerWrappersRef = useRef([])
  const backgroundsRef = useRef([])

  const listeningRef = useRef(false)
  const currentRef = useRef(undefined)
  const directionRef = useRef('down')
  const nextRef = useRef(0)
  const isAnimatingRef = useRef(false)  // 添加动画状态标志
  const lastActionTimeRef = useRef(0)  // 记录上次动作的时间戳
  const MIN_INTERVAL = 1250  // 最小间隔时间（与动画时长一致）

  const touchRef = useRef({
    startY: 0,
    endY: 0
  })

  // 向下滑入动画
  const slideIn = useCallback(() => {
    const current = currentRef.current
    const next = nextRef.current

    // 注意：isAnimatingRef 已经在 handleDirection 中设置为 true

    // 如果不是第一次，设置当前页的 z-index
    if (current !== undefined) {
      gsap.set(sectionsRef.current[current], { zIndex: 0 })
    }

    // 设置下一页的初始状态
    gsap.set(sectionsRef.current[next], {
      autoAlpha: 1,
      zIndex: 1
    })
    gsap.set(backgroundsRef.current[next], { yPercent: 0 })

    const tl = gsap.timeline({
      defaults: {
        duration: 1.25,
        ease: 'slow.inOut'
      },
      onComplete: () => {
        // 重要：先更新 current，最后才解锁状态
        console.log(`✅ 动画完成: 更新 current 从 ${currentRef.current} 到 ${next}`)
        currentRef.current = next
        // 重置时间戳为当前时间，确保下次触发必须再等待
        lastActionTimeRef.current = Date.now()
        isAnimatingRef.current = false
        listeningRef.current = true
        console.log('🔓 解锁状态, 时间戳已重置')
      }
    })

    // 滑入动画
    tl.to([outerWrappersRef.current[next], innerWrappersRef.current[next]], {
      yPercent: 0
    }, 0)

    tl.fromTo(backgroundsRef.current[next], {
      yPercent: 15
    }, {
      yPercent: 0
    }, 0)

    // 如果有当前页，添加滑出效果
    if (current !== undefined) {
      tl.to(backgroundsRef.current[current], {
        yPercent: -15
      }, 0)

      tl.add(() => {
        gsap.set(outerWrappersRef.current[current], { yPercent: 100 })
        gsap.set(innerWrappersRef.current[current], { yPercent: -100 })
        gsap.set(backgroundsRef.current[current], { yPercent: 0 })
        gsap.set(sectionsRef.current[current], { autoAlpha: 0 })
      })
    }
  }, [])

  // 向上滑出动画
  const slideOut = useCallback(() => {
    const current = currentRef.current
    const next = nextRef.current

    // 注意：isAnimatingRef 已经在 handleDirection 中设置为 true

    gsap.set(sectionsRef.current[current], { zIndex: 1 })
    gsap.set(sectionsRef.current[next], {
      autoAlpha: 1,
      zIndex: 0
    })
    gsap.set([outerWrappersRef.current[next], innerWrappersRef.current[next]], {
      yPercent: 0
    })
    gsap.set(backgroundsRef.current[next], { yPercent: 0 })

    const tl = gsap.timeline({
      defaults: {
        duration: 1.25,
        ease: 'slow.inOut'
      },
      onComplete: () => {
        // 重要：先重置状态和更新 current，最后才解锁
        console.log(`✅ 动画完成: 更新 current 从 ${currentRef.current} 到 ${next}`)
        gsap.set(backgroundsRef.current[current], { yPercent: 0 })
        currentRef.current = next
        // 重置时间戳为当前时间，确保下次触发必须再等待
        lastActionTimeRef.current = Date.now()
        isAnimatingRef.current = false
        listeningRef.current = true
        console.log('🔓 解锁状态, 时间戳已重置')
      }
    })

    tl.to(outerWrappersRef.current[current], { yPercent: 100 }, 0)
    tl.to(innerWrappersRef.current[current], { yPercent: -100 }, 0)
    tl.to(backgroundsRef.current[current], { yPercent: 15 }, 0)
    tl.fromTo(backgroundsRef.current[next], { yPercent: -15 }, { yPercent: 0 }, 0)
  }, [])

  // 处理方向逻辑
  const handleDirection = useCallback(() => {
    // 如果正在动画中，直接返回，不处理新的滚动事件
    if (isAnimatingRef.current) {
      console.log('🚫 阻止：正在动画中')
      return
    }

    const current = currentRef.current
    const direction = directionRef.current

    console.log(`🎯 触发滑动: 当前=${current}, 方向=${direction}`)

    // 立即锁定状态，防止重复触发
    listeningRef.current = false
    isAnimatingRef.current = true

    if (direction === 'down') {
      if (current !== SLIDES_DATA.length - 1) {
        nextRef.current = current + 1
        console.log(`⬇️ 向下: ${current} -> ${nextRef.current}`)
        slideIn()
      } else {
        // 已经是最后一页，重置状态
        console.log('⬇️ 已经是最后一页')
        listeningRef.current = true
        isAnimatingRef.current = false
      }
    } else if (direction === 'up') {
      if (current !== 0) {
        nextRef.current = current - 1
        console.log(`⬆️ 向上: ${current} -> ${nextRef.current}`)
        slideOut()
      } else {
        // 已经是第一页，重置状态
        console.log('⬆️ 已经是第一页')
        listeningRef.current = true
        isAnimatingRef.current = false
      }
    }
  }, [slideIn, slideOut])

  // 初始化
  useEffect(() => {
    // 设置所有 section 的初始状态
    gsap.set(outerWrappersRef.current, { yPercent: 100 })
    gsap.set(innerWrappersRef.current, { yPercent: -100 })
    gsap.set(backgroundsRef.current, { yPercent: 0 })

    // 第一个 slide 直接显示，不需要动画
    const firstIndex = 0
    gsap.set(sectionsRef.current[firstIndex], { autoAlpha: 1, zIndex: 1 })
    gsap.set(outerWrappersRef.current[firstIndex], { yPercent: 0 })
    gsap.set(innerWrappersRef.current[firstIndex], { yPercent: 0 })
    gsap.set(backgroundsRef.current[firstIndex], { yPercent: 0 })

    // 设置初始状态
    currentRef.current = firstIndex
    nextRef.current = firstIndex
    listeningRef.current = true
    isAnimatingRef.current = false
    lastActionTimeRef.current = 0

    // 清理函数
    return () => {
      listeningRef.current = false
      isAnimatingRef.current = false
    }
  }, [])

  // 滚轮事件处理
  useEffect(() => {
    const handleWheel = (e) => {
      e.preventDefault()

      const now = Date.now()
      const timeSinceLastAction = now - lastActionTimeRef.current

      // 三重检查：
      // 1. 必须在监听状态
      // 2. 不能正在动画
      // 3. 距离上次动作必须超过最小间隔
      if (!listeningRef.current || isAnimatingRef.current || timeSinceLastAction < MIN_INTERVAL) {
        console.log(`🚫 滚轮被阻止: 距上次 ${timeSinceLastAction}ms (需要 ${MIN_INTERVAL}ms)`)
        return
      }

      // 记录这次动作的时间
      lastActionTimeRef.current = now
      console.log(`⚡ 滚轮通过检查，时间戳=${now}`)

      directionRef.current = e.deltaY < 0 ? 'up' : 'down'
      handleDirection()
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [handleDirection])

  // 触摸事件处理
  useEffect(() => {
    const handleTouchStart = (e) => {
      const now = Date.now()
      if (!listeningRef.current || isAnimatingRef.current || (now - lastActionTimeRef.current < MIN_INTERVAL)) {
        return
      }
      touchRef.current.startY = e.touches[0].clientY
    }

    const handleTouchMove = (e) => {
      if (!listeningRef.current || isAnimatingRef.current) return
      e.preventDefault()
    }

    const handleTouchEnd = (e) => {
      const now = Date.now()
      if (!listeningRef.current || isAnimatingRef.current || (now - lastActionTimeRef.current < MIN_INTERVAL)) {
        return
      }

      touchRef.current.endY = e.changedTouches[0].clientY
      const diff = touchRef.current.startY - touchRef.current.endY

      if (Math.abs(diff) > 50) {
        lastActionTimeRef.current = now
        directionRef.current = diff > 0 ? 'down' : 'up'
        handleDirection()
      }
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: false })
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd, { passive: false })

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [handleDirection])

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e) => {
      const now = Date.now()
      if (!listeningRef.current || isAnimatingRef.current || (now - lastActionTimeRef.current < MIN_INTERVAL)) {
        return
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        lastActionTimeRef.current = now
        directionRef.current = 'down'
        handleDirection()
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        lastActionTimeRef.current = now
        directionRef.current = 'up'
        handleDirection()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleDirection])

  return (
    <div className="app">
      <header className="header">
        <div className="header-title">header</div>
        <div className="header-subtitle">header</div>
      </header>

      {SLIDES_DATA.map((slide, index) => (
        <Slide
          key={slide.id}
          slide={slide}
          index={index}
          sectionRef={el => sectionsRef.current[index] = el}
          outerRef={el => outerWrappersRef.current[index] = el}
          innerRef={el => innerWrappersRef.current[index] = el}
          backgroundRef={el => backgroundsRef.current[index] = el}
        />
      ))}
    </div>
  )
}

export default App
