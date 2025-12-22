import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import PropTypes from 'prop-types'

const Bubble = ({ index, size, initialX, initialY, color }) => {
  const bubbleRef = useRef(null)

  useEffect(() => {
    const bubble = bubbleRef.current
    if (!bubble) return

    // 随机速度和方向 - 降低速度模拟水泡效果
    const speedX = gsap.utils.random(0.3, 0.8)
    const speedY = gsap.utils.random(0.3, 0.8)
    let directionX = gsap.utils.random(-1, 1) > 0 ? 1 : -1
    let directionY = gsap.utils.random(-1, 1) > 0 ? 1 : -1

    // 获取容器尺寸
    const container = bubble.parentElement
    const containerWidth = container.offsetWidth
    const containerHeight = container.offsetHeight

    let x = initialX
    let y = initialY

    // 动画循环
    const animate = () => {
      x += speedX * directionX
      y += speedY * directionY

      // 碰撞检测 - 左右边界
      if (x <= 0 || x >= containerWidth - size) {
        directionX *= -1
        x = Math.max(0, Math.min(x, containerWidth - size))
      }

      // 碰撞检测 - 上下边界
      if (y <= 0 || y >= containerHeight - size) {
        directionY *= -1
        y = Math.max(0, Math.min(y, containerHeight - size))
      }

      gsap.set(bubble, {
        x: x,
        y: y
      })

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationId)
    }
  }, [index, size, initialX, initialY])

  return (
    <div
      ref={bubbleRef}
      className="bubble"
      style={{
        position: 'absolute',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: `
          radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.9) 0%, transparent 15%),
          radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.6) 0%, transparent 25%),
          radial-gradient(circle at 65% 65%, rgba(0, 0, 0, 0.05) 0%, transparent 40%),
          radial-gradient(circle at 50% 50%, ${color}25, ${color}35)
        `,
        boxShadow: `
          inset 0 -${size * 0.15}px ${size * 0.25}px rgba(255, 255, 255, 0.4),
          inset 0 ${size * 0.1}px ${size * 0.2}px rgba(255, 255, 255, 0.6),
          inset ${size * 0.1}px ${size * 0.1}px ${size * 0.2}px rgba(0, 0, 0, 0.05),
          0 ${size * 0.08}px ${size * 0.25}px rgba(0, 0, 0, 0.1),
          0 ${size * 0.05}px ${size * 0.15}px rgba(255, 255, 255, 0.2),
          0 0 0 1px rgba(255, 255, 255, 0.3)
        `,
        backdropFilter: 'blur(10px)',
        border: '1.5px solid rgba(255, 255, 255, 0.4)',
        left: 0,
        top: 0,
        pointerEvents: 'none',
        zIndex: 10,
        opacity: 0.9,
        filter: 'contrast(1.1) brightness(1.05)'
      }}
    >
      {/* 额外的高光反射 */}
      <div style={{
        position: 'absolute',
        width: '40%',
        height: '40%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, transparent 70%)',
        top: '8%',
        left: '15%',
        filter: 'blur(3px)'
      }} />
      <div style={{
        position: 'absolute',
        width: '20%',
        height: '20%',
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.9)',
        top: '12%',
        left: '20%',
        filter: 'blur(1px)'
      }} />
    </div>
  )
}

Bubble.propTypes = {
  index: PropTypes.number.isRequired,
  size: PropTypes.number.isRequired,
  initialX: PropTypes.number.isRequired,
  initialY: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired
}

export default Bubble
