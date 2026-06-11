## 1. 架构设计

```mermaid
graph TD
    A["用户界面层 (HTML5)"] --> B["样式层 (CSS3)"]
    A --> C["业务逻辑层 (JavaScript ES6)"]
    C --> D["Canvas 绘图模块"]
    C --> E["抽奖算法模块"]
    C --> F["动画控制模块"]
    C --> G["数据管理模块"]
    G --> H["内存存储 (JS Array)"]
```

## 2. 技术描述

- **前端**：原生 HTML5 + CSS3 + JavaScript ES6（无框架依赖）
- **构建工具**：无（纯静态文件，直接浏览器运行）
- **后端**：无（纯前端项目）
- **数据库**：无（使用 JavaScript 数组内存存储）
- **核心 API**：
  - Canvas 2D API：绘制转盘扇形、文字、指针
  - requestAnimationFrame：实现转盘旋转缓动动画
  - DOM API：事件监听、元素操作

## 3. 项目文件结构

| 文件路径 | 用途 |
|---------|------|
| `/index.html` | 主页面结构，包含 Canvas、按钮、滚动条、记录表格 |
| `/styles.css` | 所有样式定义，布局、动画、响应式 |
| `/script.js` | 全部业务逻辑，抽奖算法、Canvas 绘制、动画、数据管理 |

## 4. 数据模型

### 4.1 奖项配置

```javascript
// 奖项配置（硬编码固定概率）
const prizes = [
  { name: '一等奖', probability: 0.10, color: '#FF4757' },
  { name: '二等奖', probability: 0.20, color: '#FFA502' },
  { name: '三等奖', probability: 0.30, color: '#2ED573' },
  { name: '谢谢参与', probability: 0.40, color: '#747D8C' }
];
```

### 4.2 抽奖记录

```javascript
// 单条抽奖记录结构
{
  id: Number,        // 序号
  prize: String,     // 奖项名称
  time: String       // 中奖时间 (YYYY-MM-DD HH:mm:ss)
}
```

## 5. 核心算法说明

### 5.1 概率抽奖算法

1. 生成 0-1 之间的随机数 `random`
2. 遍历奖项配置，累加概率值
3. 当累加值 ≥ `random` 时，返回当前奖项索引

### 5.2 转盘旋转动画

1. 根据中奖索引计算最终停止角度
2. 设置基础旋转圈数（5-8 圈）+ 目标角度
3. 使用 requestAnimationFrame 逐帧更新旋转角度
4. 应用缓动函数（ease-out）实现减速效果
5. 动画结束后触发中奖回调

### 5.3 Canvas 绘制流程

1. 清除画布
2. 计算每个扇形的起始角度和结束角度
3. 依次绘制每个扇形区域（填充色 + 边框）
4. 绘制扇形中心位置的奖项文字
5. 绘制中心指针和装饰圆
