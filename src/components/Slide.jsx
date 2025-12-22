import { forwardRef, useMemo } from 'react'
import PropTypes from 'prop-types'
import Bubble from './Bubble'

const Slide = forwardRef(({ slide, sectionRef, outerRef, innerRef, backgroundRef }) => {
  // 为 slide2 生成气泡配置 - 水泡色调，不同大小
  const bubbles = useMemo(() => {
    if (slide.id !== 2) return []

    return [
      { size: 165, x: 100, y: 100, color: '#7dd3fc' },   // 中等
      { size: 240, x: 400, y: 300, color: '#60a5fa' },   // 最大
      { size: 135, x: 700, y: 150, color: '#a5f3fc' },   // 最小
      { size: 195, x: 900, y: 400, color: '#93c5fd' },   // 大
      { size: 150, x: 300, y: 500, color: '#bae6fd' }    // 中小
    ]
  }, [slide.id])

  return (
    <section
      className={`section section-${slide.id}`}
      ref={sectionRef}
    >
      <div
        className="outer"
        ref={outerRef}
      >
        <div
          className="inner"
          ref={innerRef}
        >
          <div
            className="background"
            ref={backgroundRef}
          >
            {/* 气泡效果 - 只在 slide2 显示 */}
            {slide.id === 2 && bubbles.map((bubble, idx) => (
              <Bubble
                key={idx}
                index={idx}
                size={bubble.size}
                initialX={bubble.x}
                initialY={bubble.y}
                color={bubble.color}
              />
            ))}

            <div className="content">
              <h1 className="title">{slide.title}</h1>
              <p className="subtitle">{slide.subtitle}</p>
              <p className="hint">{slide.hint}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})

Slide.displayName = 'Slide'

Slide.propTypes = {
  slide: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string.isRequired,
    hint: PropTypes.string.isRequired
  }).isRequired,
  sectionRef: PropTypes.func,
  outerRef: PropTypes.func,
  innerRef: PropTypes.func,
  backgroundRef: PropTypes.func
}

export default Slide
