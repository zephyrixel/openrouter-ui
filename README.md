# OpenRouter UI

本项目包含 React 演示应用和一个可单独安装的 ESM 控件库。应用的 `/components` 页面提供控件预览。

## 在其他项目使用

消费项目需要 React 19 和 React DOM 19。先在本仓库运行 `bun pm pack --destination /tmp`，再到消费项目运行 `bun add /tmp/openrouter-ui-0.1.0.tgz`。包中包含类型声明，在应用入口导入一次样式即可。

```tsx
import { useState } from 'react'
import { Button, Dropdown } from 'openrouter-ui'
import 'openrouter-ui/styles.css'

export function PageSize() {
  const [size, setSize] = useState(10)
  return (
    <>
      <Dropdown label="每页条数" items={[10, 25, 50]} value={size} onChange={setSize} />
      <Button variant="primary" onClick={() => setSize(10)}>重置</Button>
    </>
  )
}
```

- 根入口导出 `Action`、`Button`、`CheckRow`、`Choices`、`CopyButton`、`Dropdown`、`Empty`、`Modal`、`SearchField`、`Sections` 和 `Tip`，也导出对应的 Props 类型。
- `Choices` 和 `Dropdown` 支持字符串、数字和带 `value`、`label` 的对象。仅提供 `label` 时使用该字符串作值。需要数字回调时，请显式提供数字值。
- 控件使用 CSS Modules。全局仅注册以 `--oru-` 开头的主题变量，默认使用浅色主题。设置 `<html data-theme="dark">` 切换深色，弹层也会继承主题。可在主题根节点覆盖 `--oru-accent`、`--oru-radius-md` 等变量。控件包不加载应用字体或页面重置样式。
- `Action` 默认渲染链接，可通过 `as` 指定元素或路由组件。复制成功和失败分别通过 `CopyButton` 的 `onCopied` 和 `onCopyError` 处理。
- `Modal` 设置 `variant="drawer"` 后默认从左侧滑入。`drawerSide="right"` 和 `drawerSide="bottom"` 分别从右侧和底部滑入。向对应边缘滑动即可关闭，`closeAt` 可指定切换到常驻导航时自动关闭的视口宽度。
- `Choices` 的标签栏和分段按钮支持左右方向键切换，Home 和 End 可跳到首尾。横向溢出时，两侧的渐隐提示会随滚动位置变化。
- 给 `Sections` 的分组传入 `count`，折叠时也能看到该组的已选数量。数量为零时隐藏计数。

## 本地开发与验证

```sh
bun install --frozen-lockfile
bun run dev
```

运行 `bun run check` 检查类型和代码规范。运行 `bun run build` 生成应用 `dist/` 和控件库 `dist-lib/`。只需组件库时可运行 `bun run build:lib`。打包命令会自动重新构建控件库。

端到端测试使用生产构建和 Playwright Chromium。首次运行先执行 `bunx playwright install chromium`。构建完成后运行 `bun run test`，测试会自行启动本地预览服务器。
