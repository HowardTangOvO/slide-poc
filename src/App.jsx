import { useRef, useEffect, useCallback } from 'react'
import gsap from 'gsap'
import './App.css'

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

  const touchRef = useRef({
    startY: 0,
    endY: 0
  })

  // 向下滑入动画
  const slideIn = useCallback(() => {
    const current = currentRef.current
    const next = nextRef.current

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
        listeningRef.current = true
        currentRef.current = next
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
        listeningRef.current = true
        currentRef.current = next
        // 重置当前页状态
        gsap.set(backgroundsRef.current[current], { yPercent: 0 })
      }
    })

    tl.to(outerWrappersRef.current[current], { yPercent: 100 }, 0)
    tl.to(innerWrappersRef.current[current], { yPercent: -100 }, 0)
    tl.to(backgroundsRef.current[current], { yPercent: 15 }, 0)
    tl.fromTo(backgroundsRef.current[next], { yPercent: -15 }, { yPercent: 0 }, 0)
  }, [])

  // 处理方向逻辑
  const handleDirection = useCallback(() => {
    listeningRef.current = false

    const current = currentRef.current
    const direction = directionRef.current

    if (direction === 'down') {
      if (current !== SLIDES_DATA.length - 1) {
        nextRef.current = current + 1
        slideIn()
      } else {
        listeningRef.current = true
      }
    }

    if (direction === 'up') {
      if (current !== 0) {
        nextRef.current = current - 1
        slideOut()
      } else {
        listeningRef.current = true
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

    // 清理函数
    return () => {
      listeningRef.current = false
    }
  }, [])

  // 滚轮事件处理
  useEffect(() => {
    const handleWheel = (e) => {
      if (!listeningRef.current) return

      e.preventDefault()
      directionRef.current = e.deltaY < 0 ? 'up' : 'down'
      handleDirection()
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [handleDirection])

  // 触摸事件处理
  useEffect(() => {
    const handleTouchStart = (e) => {
      if (!listeningRef.current) return
      touchRef.current.startY = e.touches[0].clientY
    }

    const handleTouchMove = (e) => {
      if (!listeningRef.current) return
      e.preventDefault()
    }

    const handleTouchEnd = (e) => {
      if (!listeningRef.current) return

      touchRef.current.endY = e.changedTouches[0].clientY
      const diff = touchRef.current.startY - touchRef.current.endY

      if (Math.abs(diff) > 50) {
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
      if (!listeningRef.current) return

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        directionRef.current = 'down'
        handleDirection()
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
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
        <section
          key={slide.id}
          className={`section section-${slide.id}`}
          ref={el => sectionsRef.current[index] = el}
        >
          <div
            className="outer"
            ref={el => outerWrappersRef.current[index] = el}
          >
            <div
              className="inner"
              ref={el => innerWrappersRef.current[index] = el}
            >
              <div
                className="background"
                ref={el => backgroundsRef.current[index] = el}
              >
                <div className="content">
                  <h1 className="title">{slide.title}</h1>
                  <p className="subtitle">{slide.subtitle}</p>
                  <p className="hint">{slide.hint}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

export default App
