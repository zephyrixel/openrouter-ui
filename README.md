# OpenRouter UI

React 19 的 ESM 组件库，提供 TypeScript 声明和独立样式。运行演示应用后可在 `/components` 预览控件，`/components#forms` 和 `/components#usage-limits` 分别演示设置表单和用量管理。

管理界面示例集中在 `/components#monitoring`、`/components#table-tools` 和 `/components#navigation`。示例使用本地数据，导出示例只模拟任务进度。组件库不启动网络请求，也不依赖演示应用的布局、字体或全局重置样式。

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

## 组件索引

从 `openrouter-ui` 导入组件和对应的 Props 类型。库不依赖演示应用、路由、目录数据或服务端接口。

| 用途 | 根入口 |
| --- | --- |
| 操作 | `Action`、`Button`、`ActionMenu`、`CopyButton` |
| 表单 | `Field`、`Input`、`NumberInput`、`TagInput`、`TextArea`、`ImageUpload`、`CheckRow`、`RadioGroup`、`Toggle` |
| 筛选 | `SearchField`、`Choices`、`Dropdown`、`SearchSelect`、`DateRangePicker`、`FilterToolbar`、`ColumnPicker` |
| 数据与监控 | `Table`、`DataTable`、`Pagination`、`StatCard`、`CapacityMeter`、`DistributionChart`、`Badge`、`Progress`、`AutoRefreshButton` |
| 布局与导航 | `AppShell`、`SidebarNav`、`TablePageLayout`、`Sections`、`NavigationProgress` |
| 反馈和弹层 | `Empty`、`Alert`、`Skeleton`、`Spinner`、`Tip`、`HelpTip`、`Popover`、`Modal`、`ConfirmDialog`、`NotificationCenter`、`ExportProgressDialog`、`Toaster`、`toast` |

### 表单与筛选

```tsx
import { useState } from 'react'
import { DateRangePicker, Field, Input, NumberInput, SearchSelect, TagInput, Toggle, type DateRange } from 'openrouter-ui'

export function KeySettings() {
  const [tags, setTags] = useState<string[]>([])
  const [groups, setGroups] = useState<number[]>([])
  const [dates, setDates] = useState<DateRange | null>(null)
  const [enabled, setEnabled] = useState(true)
  return (
    <>
      <Input label="名称" name="name" required hint="用于区分不同项目" />
      <NumberInput label="并发数" name="limit" defaultValue={5} min={1} max={100}
        decrementLabel="降低并发数" incrementLabel="提高并发数" />
      <TagInput label="标签" name="tags" value={tags} onChange={setTags}
        removeLabel={tag => '移除' + tag} hint="回车添加，也可粘贴多行" />
      <Field label="分组" hint="可多选">
        {control => (
          <SearchSelect {...control} multiple name="groups" label="分组" placeholder="选择分组"
            items={[{ value: 0, label: '默认' }, { value: 1, label: '研发', description: '内部测试', keywords: ['dev'] }]}
            value={groups} onChange={setGroups} />
        )}
      </Field>
      <DateRangePicker label="使用日期" value={dates} onChange={setDates}
        presets={[{ label: '近七天', days: 7 }]} applyLabel="应用" clearLabel="清除" />
      <Toggle name="enabled" label="启用" checked={enabled} onChange={setEnabled} />
    </>
  )
}
```

- `Input`、`TextArea` 保留原生的 `onChange(event)`、`name` 和 `ref`。`error` 会替代 `hint`，并关联到控件。密码框默认带显隐按钮，可设 `revealPassword={false}`。`Field` 的渲染函数提供标签和说明所需的属性，传给自定义控件即可。
- `NumberInput` 的 `onChange` 和 `onCommit` 接收数值，清空时为 `null`。可用 `step` 设置小数步长，`locale` 与 `format` 采用 `Intl.NumberFormat` 选项。方向键和两侧按钮都能步进。
- `TagInput` 通过回车、分隔符或失焦添加，支持粘贴含逗号、分号、换行或制表符的列表。自动去除两端空白并按原顺序去重。输入为空时按退格删除末项。传入 `name` 后每个标签提交一个同名值。
- `SearchField` 回传查询字符串。`SearchSelect` 的单选值可以从 `null` 开始，多选用数组。设置 `name` 后，每个选中项提交一个同名值。单选后关闭，多选即时更新，完成按钮关闭面板。选项可用 `description` 增加一行可搜索的说明，`keywords` 补充隐藏别名，`detail` 放置费率或徽标等非交互内容。
- 单选 `SearchSelect` 传入 `clearable` 后可清空为 `null`。传入 `onSearch` 后，打开面板会回传空字符串，随后回传新查询词，选项按传入顺序直接展示。消费方负责防抖、请求和丢弃过期响应。传入 `loading` 时隐藏旧选项，`loadingText` 设置加载文案，`getLabel(value)` 可补足不在本页的已选项名称。
- `SearchSelect` 的 `searchError` 可放错误说明和重试按钮。设置 `onCreate` 后，未匹配到同名项时可选择创建。回调收到去除首尾空白的文本，由调用方添加选项并更新 `value`，因此数字值也能保留原类型。`createLabel` 可定制菜单文案。远程创建时仍须由调用方校验重名。
- `DateRangePicker` 使用本地日历日期，`from` 和 `to` 均包含在内。`presets` 可传 `{ label, days }` 表示含今天的最近几天，也可传 `{ label, range }` 指定日期范围或接收本地当天的计算函数。超出 `min`、`max` 的预设会禁用。按应用才回传范围，关闭丢弃草稿，清除立即回传 `null`。可传入 React DayPicker 的 `locale`、`weekStartsOn` 和自定义 `formatRange`。日期与搜索选择器在 768px 以下改为底部抽屉。
- `ImageUpload` 的值为 `File | null`，可选择、拖放或在控件聚焦时粘贴图片，默认允许不超过 5 MiB 的 PNG、JPEG、WebP。`accept` 支持图片 MIME 类型、`image/*` 和扩展名，要求文件带有图片 MIME 类型。`maxBytes` 配置大小，`typeError` 和 `sizeError` 自定义错误文案。预览使用本地对象 URL，上传和服务端校验由消费项目处理。

### 数据表与分页

```tsx
import { useState } from 'react'
import { DataTable, Pagination, type TableSort } from 'openrouter-ui'

export function Accounts({ names }: { names: string[] }) {
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'asc' })
  const [keys, setKeys] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const count = Math.ceil(names.length / 10)
  const current = Math.min(page, count || 1)
  const ordered = names.toSorted((a, b) =>
    sort.direction === 'asc' ? a.localeCompare(b) : b.localeCompare(a)
  )
  return (
    <>
      <DataTable label="账号" mobile="cards" rows={ordered.slice((current - 1) * 10, current * 10)}
        rowKey={name => name} columns={[{ key: 'name', header: '名称', sortable: true, cell: name => name }]}
        selection={{ keys, onChange: setKeys, rowLabel: name => '选择' + name, selectAllLabel: '选择本页' }}
        sort={sort} onSort={next => { setSort(next); setPage(1) }} />
      <Pagination count={count} page={current} onChange={setPage} showJump />
    </>
  )
}
```

- `DataTable` 的 `rowKey` 要唯一。由消费方处理排序、筛选和切页，因此可以接服务端分页。`loading` 用骨架占位，`empty` 可替换空状态。复杂表头可直接用 `Table` 包裹原生 `thead` 和 `tbody`。
- 可选的 `selection` 由使用方管理行键数组，适合跨页批量操作。全选只增删当前 `rows` 中可选的键，跳过 `isDisabled(row)` 返回真的行。筛选条件改变后是否清空选择由使用方决定。
- 默认在窄容器内横滚并固定首列。`mobile="cards"` 在容器宽度不超过 600px 时改为逐条卡片，首列作标题，其余字段沿用列名，排序和全选入口移到列表上方。可给操作列设置 `cardAction: true`，将菜单放到卡片标题旁。`FilterToolbar` 的 `mobileLayout="stacked"` 让手机搜索独占首行。
- `Pagination` 的 `count` 是总页数，`page` 从 1 开始。可组合 `pageSize`、`pageSizes` 与 `onPageSizeChange`，设置 `showJump` 后可输入页码按回车跳转。
- `Table` 和 `DataTable` 可用 `maxHeight` 限制高度并固定表头，`stickyActions` 固定末列，`density="compact"` 收紧行距。宽度小于 420px 时解除末列固定，避免遮盖中间内容。卡片模式下高度随内容展开。后台更新时用 `refreshing` 保留现有行和焦点。
- `expansion` 用行键控制展开，`canExpand` 可跳过没有明细的行，`render` 只在展开时调用。将 `ColumnPicker` 的隐藏键用于过滤列定义，建议锁定标题列和操作列。`Toggle hideLabel` 在表格内隐藏可见文字，仍需传入能区分行的标签。

```tsx
import { useState } from 'react'
import { ColumnPicker, DataTable, TablePageLayout, type DataColumn } from 'openrouter-ui'

type Site = { id: number; name: string; region: string; detail: string }
const columns: DataColumn<Site>[] = [
  { key: 'name', header: '站点', locked: true, cell: (row) => row.name },
  { key: 'region', header: '地区', cell: (row) => row.region },
]

export function Sites({ rows }: { rows: Site[] }) {
  const [hidden, setHidden] = useState<string[]>([])
  const [expanded, setExpanded] = useState<number[]>([])
  return (
    <TablePageLayout
      title="站点"
      actions={
        <ColumnPicker
          columns={columns}
          hiddenKeys={hidden}
          onChange={setHidden}
          label="显示列"
          resetLabel="全部显示"
          closeLabel="关闭"
        />
      }
    >
      <DataTable
        label="站点"
        mobile="cards"
        rows={rows}
        rowKey={(row) => row.id}
        columns={columns.filter((column) => !hidden.includes(column.key))}
        expansion={{
          keys: expanded,
          onChange: setExpanded,
          rowLabel: (row, open) => (open ? '折叠' : '展开') + row.name,
          render: (row) => row.detail,
        }}
      />
    </TablePageLayout>
  )
}
```

### 监控、任务与导航

- `AutoRefreshButton` 的 `intervalSeconds` 为正整数秒，`null` 表示关闭。用 `onIntervalChange` 更新它。手动和自动刷新共用 `onRefresh`，返回请求的 Promise，完成后重新计时。页面隐藏、`disabled` 或 `loading` 时暂停，恢复后重新计时。失败会显示重试图标，`onError` 可接入业务提示。
- `Progress value={null}` 显示未知进度。`NavigationProgress` 由 `active` 控制，默认固定在页面顶部，`placement="inline"` 可放在局部区域。`ExportProgressDialog` 通过 `current`、`total`、`estimatedTime` 展示任务。关闭只触发 `onOpenChange`，显式取消才调用 `onCancel`，实际中止和状态清理由业务侧处理。
- `StatCard` 的 `trend` 支持方向、文字和独立颜色，延迟下降时可用 `{ direction: 'down', label: '8%', tone: 'success' }`。`CapacityMeter` 的 `items` 接收多项用量，默认在 80% 提醒，达到上限时标红，`max: null` 表示无限制。`DistributionChart` 用 `variant="donut"` 或 `"bar"` 展示分布，图例始终提供数值与占比，传入 `onSelect` 后可通过键盘操作。容量和分布项的 `label` 在同组内应唯一。
- `AppShell` 提供 `sidebar`、`header`、`actions`、内容区。容器窄于 `collapseAt` 时切换为抽屉，默认阈值为 768px。可用 `sidebar={close => …}` 在导航完成后关闭抽屉。`SidebarNav` 用 `groups` 组织链接或受控操作项。`TablePageLayout` 接受 `actions`、`toolbar`、`selection` 与 `footer` 插槽。
- `Popover` 接收一个可聚焦的 `trigger`、标题和可选底栏，支持受控与非受控用法。`NotificationCenter` 根据 `items` 的 `read` 字段统计未读数，调用方在 `onSelect` 和 `onMarkAllRead` 中更新数据。

### 弹层、反馈和主题

- `Tip` 给现有控件补充悬停和聚焦说明。`HelpTip` 自带信息按钮，也可在触屏上点按展开，按 Escape 或点按外部关闭。
- `ConfirmDialog` 由 `open` 控制，默认聚焦取消。`onConfirm` 由消费方在操作完成后关闭弹窗。异步期间传入 `loading` 可阻止重复提交和意外关闭。`Button` 也支持 `loading` 与 `variant="danger"`。
- 在应用根部挂载一次 `<Toaster />`，调用 `toast.add({ type: 'success', title: '已保存' })`。返回的 ID 可用于 `toast.update` 和 `toast.close`。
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
