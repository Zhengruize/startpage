# Startpage

纯静态个人起始页。三个文件，零构建步骤，零运行时框架。

当前版本 `v15.1.0`。

## 功能

| 功能 | 实现要点 | 可配置 |
| --- | --- | --- |
| 快捷链接 | 12 个默认条目，增删改、拖拽排序或序号排序，20 个预设图标 + 自定义类名 / 图片地址 | 是 |
| 搜索 | 百度 / Bing / 搜狗 / 360，可替换为自定义搜索地址（`%s` 占位） | 是 |
| 天气 | Open-Meteo / AccuWeather / Weather.com 三种数据源，城市预设 + 自定义经纬度，可调更新间隔（默认 2 分钟） | 是 |
| 时钟 | 本地 / WorldTimeAPI / TimeAPI 三种数据源，12 或 24 小时制，点击跳转自定义时间站点 | 是 |
| 温度单位 | 摄氏度 / 华氏度 | 是 |
| 主题 | 浅色 / 深色，支持跟随系统，手动切换后覆盖系统设置 | 是 |
| 光标光晕 | 跟随鼠标的径向渐变层，浅色与深色模式独立开关，直径 / 颜色 / 强度可调 | 是 |
| Dock 动效 | 卡片基于高斯衰减函数弹性缩放，可总开关并调整放大倍率 / 影响半径 / 抬升高度 | 是 |
| 弹窗动效 | 进入与退出动画各自独立选择，共 5 种预设，时长可调 | 是 |
| 点击涟漪 | 点击位置向外扩散，跳转延迟可调（默认 200 ms） | 是 |
| 布局 | 卡片最小列宽、页面标题可调 | 是 |
| 配置迁移 | 导出 / 导入 JSON 配置文件 | 是 |
| 高级设置 | 关于页连点版本号解锁，次数可调（默认 10 次） | 是 |

## 技术栈

- HTML5，`viewport-fit=cover` 适配刘海屏
- CSS3，CSS 变量驱动主题与圆角，Grid / Flexbox 布局
- 原生 JavaScript（ES6+），无 jQuery、无框架
- Font Awesome 6.4.0，cdnjs 公共 CDN
- Google Fonts Inter，字重 300–800
- Open-Meteo API，无需 API Key

## 目录结构

```
├── index.html          # 页面结构：搜索、卡片、组件、各弹窗
├── css/style.css       # 全部样式：变量、布局、动画、响应式
├── js/script.js        # 全部逻辑：渲染、设置、主题、动效
├── favicon.ico
├── LICENSE
└── README.md
```

## 运行

```bash
# Python
python3 -m http.server 3000

# Node.js
npx serve
```

打开 `http://localhost:3000`。直接以 `file://` 打开时部分浏览器会拦截 `fetch`，天气功能可能失效，建议使用本地服务器。

## 实现说明

### 层级结构

| 元素 | z-index |
| --- | --- |
| 卡片 hover 态 | 2 |
| `.cursor-glow` | 5 |
| 自定义下拉面板（迁移到 body 后） | 99999 |
| `.modal` / `.about-modal` | 1000 |
| `#addLinkModal` | 2000（内联） |
| `.custom-dialog` | 2000 |

### 主题系统

主题以 `<html data-theme="dark">` 标记，配色全部走 `:root` 与 `[data-theme="dark"]` 下的 CSS 变量。系统主题变化由 `matchMedia('(prefers-color-scheme: dark)')` 监听，用户手动切换后写入 `userManuallySwitchedTheme`，此后不再跟随系统。

### 自定义下拉组件

页面中没有原生 `<select>`。下拉框由 `.custom-select` / `.select-selected` / `.select-items` 组成，展开时把 `.select-items` 迁移到 `document.body` 并改为 `position: fixed` 按触发元素位置定位，以脱离祖先 `transform` 形成的层叠上下文；关闭时迁回原父节点。点击外部收起由单一 `document` 监听统一处理。

### Dock 动效

鼠标在容器内移动时，逐卡计算到指针的距离并按高斯衰减求影响系数：

```
influence = exp(-d² / (2σ²))
cardScale = 1 + (1.3 - 1) × influence
lift      = -14px × influence
```

其中 `radius` 默认 180、`σ = radius / 4.5`，放大倍率、影响半径与抬升高度均可在高级设置中调整。图标额外叠加 `1.22` 倍缩放与 `lift` 位移，图标内层再叠加 `1.28` 倍。计算在 `requestAnimationFrame` 内执行，监听绑定在 `.container` 上。

### 光标光晕

`div.cursor-glow` 由 JS 动态插入 `body`，尺寸 200×200，`position: fixed`，`z-index: 5`，位于卡片之上、弹窗之下。位置通过 `transform: translate3d(x, y, 0)` 更新，避免 `left` / `top` 触发布局；直径、颜色与强度通过 CSS 变量 `--glow-size`、`--glow-light-c1/c2`、`--glow-dark-c1/c2` 注入。显示状态由 `body` 上的 `glow-light-on` / `glow-dark-on` 类控制，鼠标移出页面时追加 `.glow-hidden`。

### 输入设备自适应

启动时先按硬件能力给出初始判断：

```js
'ontouchstart' in window
navigator.maxTouchPoints > 0
navigator.msMaxTouchPoints > 0
window.matchMedia('(pointer: coarse)').matches
```

运行期间不再沿用这一静态结论，而是通过 Pointer Events 的 `pointerType` 实时切换 `inputMode`：

| 触发 | 结果 |
| --- | --- |
| `pointermove` / `pointerdown` 且 `pointerType === 'mouse'` | 切到鼠标模式，启用 Dock 动效与光标光晕 |
| `pointerdown` 且 `pointerType === 'touch'` / `'pen'` | 切到触摸模式，立即复位卡片缩放、隐藏光晕 |

因此二合一设备可以在「触屏笔记本 + 外接鼠标」场景下正常工作：用鼠标时动效与光晕生效，改用手指点屏幕时立即停止。切换动作以 `inputmodechange` 事件广播，Dock 与光晕各自监听并复位。当前模式同时写入 `body[data-input]` 与 `body[data-touch]`（后者用于兼容既有触屏样式）。

### 弹窗

三套结构共用同一套视觉规则：

| 容器 | 内容面板 | 用途 |
| --- | --- | --- |
| `.modal` | `.modal-content` | 自定义链接、添加链接、设置、高级设置 |
| `.custom-dialog` | `.dialog-content` | 确认 / 提示对话框 |
| `.about-modal` | `.about-content` | 关于 |

遮罩层为 50% 黑色 + `backdrop-filter: blur(6px)`，内容面板为 60% 半透明 + `backdrop-filter: blur(36px) saturate(180%)`。

进出动画由两套 keyframes 组成，通过 `body[data-anim-in]` 与 `body[data-anim-out]` 选择：

| 值 | 进入 | 退出 |
| --- | --- | --- |
| `scale` | 0.9 → 1 | 1 → 0.86 |
| `slide` | 下移 48px → 原位 | 原位 → 下移 36px |
| `fade` | 透明度 0 → 1 | 透明度 1 → 0 |
| `bounce` | 0.82 → 1.04 → 1 | 1 → 1.03 → 0.9 |
| `flip` | 绕 X 轴 -24° → 0° | 0° → 20° |

时长由 CSS 变量 `--dlg-dur-in` / `--dlg-dur-out` 注入，退出时长默认取进入的 75%。关闭时先加 `.fade-out` 类，等待退出时长后再摘除 `.active`，因此退出动画能完整播放。

### 高级设置

关于页的版本号在 2 秒内连续点击若干次后解锁高级设置入口，次数可配（默认 10，范围 3–30）。该面板包含打开方式、天气与时间卡片跳转地址、6 个独立圆角控制器、卡片显隐、天气更新间隔、数据源与密钥、外观参数、弹窗动效，以及配置导入导出。

## 数据存储

全部设置保存在 `localStorage`，共 46 个键（导出 / 导入使用同一份白名单）：

| 分类 | 键 |
| --- | --- |
| 主题 | `theme`、`systemTheme`、`userManuallySwitchedTheme` |
| 搜索 | `searchEngine`、`searchOpenInNewTab` |
| 快捷链接 | `customLinks`、`quickLinksOpenInNewTab` |
| 天气 | `weatherLocation`、`weatherSource`、`weatherUpdateInterval`、`weatherCardUrl` |
| 时钟 | `timeSource`、`timeCardUrl` |
| 卡片显隐 | `showWeatherCard`、`showTimeCard` |
| 玻璃效果 | `glassEffect` |
| 光标光晕 | `glowLight`、`glowDark`、`glowSize`、`glowColor`、`glowAlpha` |
| Dock | `dockEnabled`、`dockScale`、`dockRadius`、`dockLift` |
| 动效 | `rippleDelay` |
| 显示 | `tempUnit`、`clockFormat`、`gridMinWidth`、`pageTitle`、`advancedEntryClicks` |
| 自定义位置 | `customLocation`、`customLocationName`、`timeZone` |
| 自定义搜索 | `customSearchUrl` |
| 数据源密钥 | `accuWeatherKey`、`weatherComKey` |
| 圆角 | `dialogBorderRadius`、`selectBorderRadius`、`inputBorderRadius`、`buttonBorderRadius`、`cardBorderRadius`、`iconBorderRadius` |
| 弹窗动效 | `dialogAnimIn`、`dialogAnimOut`、`dialogAnimDuration` |

圆角为 6 个独立 CSS 变量，运行时默认值：对话框 20、选择框 16、输入框 16、按钮 20、卡片 20、图标 50（单位 px，图标为百分比）。

## 性能

- 常驻页面不保留 `backdrop-filter`。页面背景为纯色，对纯色做模糊不产生视觉差异，因此卡片与信息组件使用半透明填充，模糊仅出现在弹窗图层。
- 动画只使用 `transform` 与 `opacity`，不逐帧重绘 `box-shadow`。
- 光标光晕通过 `translate3d` 位移，不触发布局。
- 不可见状态下不播放动画（确认框的脉冲动画仅在 `.custom-dialog.active` 时启动）。
- 触屏设备关闭 hover 类效果与合成层预留。
- 设置中的「玻璃质感效果」开关会在 `body` 上加 `.no-glass`，将弹窗与输入框的 `backdrop-filter` 覆盖为 `none`。

## 浏览器兼容

| 浏览器 | 版本 |
| --- | --- |
| Chrome / Edge | 88+ |
| Firefox | 103+ |
| Safari | 9+（`-webkit-backdrop-filter`） |

不支持的 `backdrop-filter` 时弹窗降级为纯色背景，其余功能不受影响。

## 已知限制

- 所有配置存于 `localStorage`，不跨设备同步，清除缓存即重置。
- 天气数据依赖 Open-Meteo 服务的可用性。
- 图标库为完整 Font Awesome 包，实际使用约 20 个图标。
- `index.html` 中的静态资源版本参数（`?v=`）需在发布时手动更新，否则回访用户可能命中旧缓存。
- AccuWeather 与 Weather.com 需要各自申请 API Key 并填入高级设置，未填写时自动回退 Open-Meteo。
- 导出的配置文件包含 API Key 明文，请勿公开分享。
- WorldTimeAPI / TimeAPI 为第三方公共服务，可用性不由本项目保证，请求失败时回退本地时间。

## 许可

[Apache License 2.0](LICENSE)。使用时需保留原始版权声明与许可证文件。

© 2026 郑睿泽
