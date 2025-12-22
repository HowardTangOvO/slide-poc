# GSAP 全屏滚动项目

这是一个使用 `GSAP` 实现全屏垂直滚动和分阶段动画效果的 React 项目。

## 功能特点

- **Slider 1**: 第一个主滑块
- **Slider 2**: 第二个主滑块
- **Slider 3**: 包含特殊全屏滚动效果的主滑块
  - 第 1 次向下滚动: **Slider 3-1** 从小到大全屏 zoomIn 进入（占满屏幕）
  - 第 2 次向下滚动: **Slider 3-1** zoomOut 消失，**Slider 3-2** 全屏 zoomIn 进入（占满屏幕）
  - 第 3 次向下滚动: 完成所有阶段，解锁继续滚动
  - 第 4 次向下滚动: 进入 **Slider 4**
  - ⚠️ **重要**: 必须在 Slider 3 中完成所有阶段，才能继续到 Slider 4
- **Slider 4**: 最后一个主滑块

## 技术栈

- React 18
- Vite
- GSAP (GreenSock Animation Platform)
- @gsap/react (GSAP 官方 React 插件)
- CSS3

## 安装和运行

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

然后在浏览器中打开 `http://localhost:5173`

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用说明

1. 使用**鼠标滚轮向下**或**方向键 ↓** 在主滑块之间垂直滚动
2. 当到达 **Slider 3** 时：
   - **第 1 次向下滚动**: Slider 3-1 以全屏 zoomIn 动画效果出现（占满整个屏幕）
   - **第 2 次向下滚动**: Slider 3-1 zoomOut 退出，Slider 3-2 以全屏 zoomIn 动画效果进入
   - **第 3 次向下滚动**: 完成所有阶段，解锁继续滚动
   - **第 4 次向下滚动**: 才能继续到 Slider 4
3. 屏幕顶部的提示信息会引导你完成每一步
4. 可以随时向上滚动返回之前的滑块（返回 Slider 3 会重置阶段）

## 项目结构

```
/Users/hodeng/work/fullpage/
├── src/
│   ├── App.jsx          # 主应用组件（包含嵌套滑块逻辑）
│   ├── App.css          # 应用样式
│   ├── index.css        # 全局样式
│   └── main.jsx         # 入口文件
├── package.json
└── README.md
```

## 关键实现

### 分阶段滚动控制

项目使用 GSAP 和状态管理来实现流畅的全屏滚动和分阶段动画：

- 使用 `useState` 跟踪当前滑块索引和 Slider 3 的阶段（0-3）
- 使用 GSAP 的 `gsap.to()` 方法实现平滑的垂直滚动动画
- 监听 `wheel` 事件，在 Slider 3 中实现分阶段控制
- 防抖处理（700ms）确保动画完整播放
- 支持键盘方向键控制（↑ ↓）

### @gsap/react 使用

#### 页面滚动动画

```javascript
import { useGSAP } from '@gsap/react';

const { contextSafe } = useGSAP({ scope: containerRef });

const scrollToSlide = contextSafe((index) => {
  gsap.to(containerRef.current, {
    y: -index * window.innerHeight,
    duration: 0.8,
    ease: 'power2.inOut',
  });
});
```

#### ZoomIn 动画效果

使用 `useGSAP` hook 监听 `slide3Stage` 状态变化，自动触发卡片动画：

```javascript
useGSAP(
  () => {
    if (slide3Stage >= 1) {
      gsap.to('.nested-card-1', {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: 'back.out(1.7)', // 弹性缓动效果
      });
    }
  },
  { dependencies: [slide3Stage], scope: containerRef },
);
```

- 卡片初始状态：`opacity: 0`, `scale: 0.3`
- 使用 GSAP 的 `back.out(1.7)` 实现弹性缓动效果
- 动画时长 0.6 秒
- 完全由 GSAP 控制，性能更优

### 优势

- **更流畅的动画**: GSAP 提供业界领先的动画性能
- **React 集成**: `@gsap/react` 提供专门的 hooks，与 React 生命周期完美集成
- **自动清理**: `useGSAP` 自动处理动画清理，避免内存泄漏
- **contextSafe**: 确保动画在组件卸载时不会执行，提高稳定性
- **更灵活的控制**: 可以精确控制每个滚动和动画的时机
- **更小的包体积**: 相比 Swiper，GSAP 核心库更轻量
- **更强的兼容性**: GSAP 在各种浏览器上表现一致
- **声明式动画**: 使用 dependencies 自动响应状态变化

### 视觉反馈

- 每个滑块都有独特的渐变背景色
- 嵌套滑块使用卡片式设计，带有阴影效果
- 提示信息会根据完成状态动态更新
- 脉冲动画提示用户操作方向

## 自定义

你可以通过修改以下文件来自定义项目：

- `src/App.jsx`: 修改滑块内容和逻辑
- `src/App.css`: 修改样式、颜色和动画
- `src/index.css`: 修改全局样式

## License

MIT
