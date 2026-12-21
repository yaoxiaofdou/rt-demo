---
name: lt-web-design
description: Use when designing, redesigning or reviewing any page, dialog, state or component of the Light Travel website (lighttravelcycling.com) or the lt-redesign prototype — inner pages, checkout, payment, orders, account, after-sale, popups, cookie banner, 404 — or when a new page risks looking different from the rest of the site.
---

# Light Travel 官网设计系统

## 核心原则

整站一种设计语言。新界面先从已批准的页面里找同类，照着做；找不到同类才新建组件，新建的也必须用这里的 token 和规则。
不是每个界面都要“有设计感”，但每个界面都要看得出是 Light Travel。

Light Travel 的识别来自四样东西，按这个顺序用：
1. **真实产品照片**：轮组、轮圈、工厂的真彩色照片，是品牌最重要的识别。
2. **字体性格**：Archivo 粗体大标题，加一个蓝色斜体关键词。
3. **尺子刻度 `.tk`**：测量感母题，来自首页页脚。只做装饰性分隔（页脚、产品卡、产品舞台底部），不拿来当进度条。
4. **深色汇总卡 / 深色区块**：用于金额和总结。

画出来的插画、徽章、装饰图形都不在这个清单里。

## 页面先分类型

| 类型 | 页面 | 页头页脚 | 允许 |
|---|---|---|---|
| 营销内页 | testing, products, product, service, contact, about, oem, news, videos, gallery, story… | 完整导航 + 大页脚（`site.js` 默认） | 嵌入式圆角大图、斜体大标题、大号蓝色数据、`.tk`、深色区块 |
| 交易流程 | cart → order-confirmation → payment-result | 封闭式：`<body data-chrome="checkout" data-step="N">` 只显示 logo、步骤条和一行页脚 | 产品抠图、细线行、白底描边输入框、深色汇总卡；标题保持克制 |
| 账户 / 订单 / 售后 | orders, order-detail, after-sale, messages, account | 完整导航（用户已离开结账流程） | 和交易页同一套组件；进度轨道放在订单详情里 |
| 弹窗 / 提示 | `.mdl` 弹窗, `.toast`, cookie, 404 | 不涉及 | 白卡 + 一个标题 + 一句说明 + 主次按钮 |

交易页的“丰富感”只来自三样：**产品照片**、**真实数据可视化**（例如配送路线地图）、**有含义的小图标**。不放营销模块。

## Token（`lt-redesign/css/site.css`，只引用，不新造颜色）

| 用途 | 值 |
|---|---|
| 主蓝 / 浅蓝 / 深底上的蓝 | `--blue #2f6db5` / `--blue-soft #e8eef8` / `--blue-on-dark #78a6e6` |
| 文字 | `--ink #16181b`、`--ink-2 #3b3e44`、`--muted #67696d` |
| 线 / 浅底 / 深底 | `--line #e3e5e8`、`--bg-soft #f1f2f4`、`--dark #0b0c0e` |
| 圆角 | `--r-sm 10`、`--r 16`、`--r-lg 24`、`--pill 999` |
| 布局 | `.wrap` = 1344 + 两侧 48 gutter，内页宽度和首页一致，响应式断点 1100 / 760 |
| 动效 | `--ease cubic-bezier(.2,.7,.2,1)`；进场 0.5–1.2s，只做位移、淡入或轮子旋转 |
| 状态色（只用于状态圆点和描边） | 警告 `#c48a1f`，错误 `#c2412d` |

## 字体与标题

- 字体只用 Archivo（`assets/fonts`）；字重 400 / 600 / 650 / 750。
- 页面标题用 750，letter-spacing 约 -.03em，最后一个关键词用 `<em>` 写成斜体，例如 `Order <em>Confirmation</em>`、`Payment <em>Successful!</em>`。
  - 营销内页：斜体关键词是蓝色（`.h1 em` 等，site.css）。
  - 交易页和账户页（cart、确认、支付结果、订单、售后）：斜体关键词用正文黑色，不加蓝色。这是已批准页面的实际效果，保持克制。
  - 写法：`const w=h.split(' '),l=w.pop(); h1.innerHTML=w.join(' ')+' <em>'+l+'</em>'`
  - 一个标题只能有一个 `<em>`；分区小标题（h2）不用斜体。
- 小号大写标签（eyebrow、ORDER SUMMARY、步骤条）：12px，600 字重，letter-spacing .1–.14em。
- 金额和编号加 `font-variant-numeric:tabular-nums`。最重要的金额用大号 750 字重。

## 组件（复用，不重写）

| 组件 | 在哪里 | 要点 |
|---|---|---|
| 按钮 | `.btn .btn-primary/.btn-ghost/.btn-ink`（site.css, cart.css） | 胶囊形，高 52（结果页 56）；图标在文字左侧；加载状态用 `.spn` 加文案 |
| 文字链接 | `.link` | 蓝色下划线，例如 “Continue Shopping” |
| 深色汇总卡 | `.sum > .sum-in`（cart.css） | 一个页面只放一张，sticky；dl 行之间用细线；`.tot` 放大号总额 |
| 细线行列表 | `.ol li`、`.oi li` | 产品图放在浅灰圆角底上，multiply 混合；数量用蓝色角标 `<b>` |
| 表单 | `.fd input`（checkout.css） | 高 50，圆角 12，白底，1px `#d9dce0` 描边；聚焦时蓝色描边加 3px 光圈；出错用 `.fd.bad` |
| 分区编号 | `.cs-n` 01…05 | 只用在要按顺序填写的表单（结账、售后申请）；详情页不编号 |
| 步骤条 | `site.js` 的 `ck-hd` | 步骤之间用刻度连接线；手机上只显示数字和当前步骤名 |
| 账户页 v4 | `.od-cv`（地图底 + 浮动白卡 `.od-p` + 卡内 `.trk`）`.stage`（payment.css）`.u4-grid` `.u4-facts` `.u4-sum`（account.css） | 见“账户页 v4 语言” |
| 状态词 | `.sw`（account.css） | 彩点 + 12px 大写状态词；蓝 = 进行中（点有呼吸光圈），绿 = 完成，琥珀 = 待付款/待审核，红 = 被拒，灰 = 取消/关闭，墨色 = 退款。一个订单/售后只显示一个状态；售后用 `LT.asState` 把审核和处理合成一个 |
| 账户页页头 | `.ax-mh` + `.ax-tabs` | 超大粗斜体标题，右侧当前筛选的数量大细体数字；下面是文字筛选条（墨色上线、蓝色下划线） （v2，按 v3 改造中，新页面不要再用） |
| 列表行 | `.or`（订单 / 售后记录） | 无卡片框的细线行：216px 产品图（多件叠小卡，售后左上角放服务图标）→ 状态词 + 标题 + 商品 + 编号日期 → 大号细体金额 → 一个实心主操作 + View Details 箭头链接 （v2，按 v3 改造中，新页面不要再用） |
| 详情首屏 | `.ax-hero` | 左：eyebrow + 编号 + 状态做大标题 + 一句话（订单用 LT.MSG，售后用管理员备注）+ `.ax-ms` 节点（文字在先，上方 2px 进度线）+ 操作/下一步表单；右：`.ax-stage` 大产品舞台 + `.tk` + 名称（售后左上角服务标签） （v2，按 v3 改造中，新页面不要再用） |
| 编辑式分区 | `.ax-sec` | 左 300px 编号 + 标题，右内容；首条线墨色；编号按显示的分区自动排 （v2，按 v3 改造中，新页面不要再用） |
| 金额汇总 | `.ax-sum` | 深色卡，细线行，最后一行是最大的细体总额（TOTAL COST / Refund Amount） （v2，按 v3 改造中，新页面不要再用） |
| 售后申请 | `.ax-ty` `.ax-ri` `.ax-ev` `.ax-bar` | 服务类型是 5 张大方块（选中变深色）；退货商品圆形勾选 + 步进器；凭证方块 + 虚线 Add Photos；底部吸附条放 Estimated Refund 大数字和 Submit（右侧给浮动聊天按钮留 76px） |
| 产品舞台 | `.stage`（payment.css） | 浅灰大圆角底 + 主产品抠图 + 底部 `.tk` 刻度 + 名称 + 其余商品缩略图；进场时轮子滚入 |
| 配送路线地图 | `.route` + `assets/world-dots.svg` | 点阵世界地图（等距圆柱投影，纬度 78~-58）；厦门为起点（白色标签），客户城市为终点（深色标签），蓝色弧线描线动画；国家到坐标的对照表放在前端 |
| 弹窗 | `.mdl` | Esc 和点击遮罩可以关闭；确认按钮执行时显示 spinner，并禁用两个按钮 |
| Toast | `#toast.toast` | 3 秒后消失 |
| 图标 | `js/lt-icons.js` 雪碧图 | `<svg class="ic"><use href="#i-NAME"/></svg>`；24 网格，1.6 线宽；重点色用 `--ia` |

## 图片规则

- 所有照片都用真彩色，不加蓝色或单色滤镜（运营的反馈）。照片上的文字靠深色渐变遮罩保证可读。
- 营销页的照片做成嵌入式圆角（`.rec .ph`，在卡片里内缩 8px，圆角 18）。不用竞品 LB 那种黑白、满版、棋盘格排列。
- 产品抠图统一放在 `--bg-soft` 底上，用 `mix-blend-mode:multiply`；hover 时轮子轻微旋转（`rotate(-20deg)`，1.2s）。
- 允许替换成更好的图片或做更好的处理；不允许用插画替代产品。

## 图标规则

图标只在“读者靠它更快理解”时使用：
- 状态：✓ / ! / ✕ / 退款 / 信息。
- 联系方式（电话、邮箱）、联系人类型（个人 / 公司）。
- 物流方式（EMS → box，DHL → plane）、预计送达（truck）、保险（shield）、支付卡。

不要给每个分区标题配一个图标方块，也不要用图标做装饰。

## 文案规则（硬性）

- 界面上的每一个字都要来自生产环境已有文案（QQTY-NEW 的 `pages/**.vue`，或线上站点），原样照抄，包括大小写和标点。
- 写代码时在注释里写明出处文件，例如 `pages/order/payment-result/index.vue`。
- 缺文案时：用生产里现成的同义标签；实在没有的，标出“需要运营提供”，不能自己编。
- 下面三个问题永远不要提：WR32-45 的笔误、929 和 939 的价格差、测试分组。
- 数据只用接口已经返回的字段（例如 `/website/order/detail` 返回的 order + orderItems）。没有的字段（例如状态时间）不做，不为了 UI 去改接口或后台。

## 已被否决的做法（不要再做）

| 做法 | 用户反馈 | 改成 |
|---|---|---|
| 灰色方块一层层堆叠的表单 | “模版一样，别胡弄” | 细线分区加编号 |
| 交易页用营销 hero、大装饰数字、斜体分区标题 | “跟官网模块界面一样了” | 封闭式结账页加克制的标题 |
| 结果页只有文字 | “太简单…没有任何专属于我们网站的icon和图案” | 产品舞台加路线地图加状态图标 |
| 手绘轮子徽章、水印、到处都是图标方块、7 站灰色进度轨道 | “你觉得好看？” | 用产品照片当品牌时刻；进度轨道移到订单详情 |
| 每个页面各用一种风格 | “会被人笑话” | 先找同类页面，照着做 |
| 用尺子刻度当订单进度条 | “这个尺子的进度条不好看” | 订单状态块（一句话 + 4 个节点） |
| 没有文字的分段进度条（列表卡片上、6 段、当前段填一半） | “这个分段的，用户看得懂？” | 进度只放详情页，用一句话说明 + 带名字和时间的节点 |
| 照抄 LB 的布局 | 怕有麻烦 | 只参考原则（例如 Baymard 的研究、Apple 和 Shopify 的结构），视觉用自己的系统 |
| 订单/售后 v1：按接口字段排“标签+值”格子，订单号当标题，产品图做成缩略图，一个订单挂多个状态标签，五个页面同一个“标题+细线分区+右侧深色卡”公式 | “是不是都是像模版，UI和UX都不过关，简直太糟糕了” | Account v2（见下）：状态就是标题，产品大图，一个状态一句话，一个主操作，大号细体数字 |
| Account v2：120px 状态大标题、每页一个大轮子舞台、超细大数字和计数、处处大写小标签和 01/02 编号；七页各一种页头 | “说不出的味道…设计元素放在一个界面展示还行，全都这样子看起来就很怪”；“我看lb的界面就很干净整洁，透露着一股高级感” | Account v3（见下）：确认页骨架 + 固定字号预算 + 品牌亮点按流程限量 |
| Account v3：确认页骨架原样套用（灰框状态块 + 左标签右值长行 + 深色卡），白底开场 | “看起来还是像模版”；“设计感从字体、布局、间距等多方面体现” | Account v4：深色照片横幅开场 + 实测的字号/字重/颜色/圆角清单 + 12 栏网格 + 标签在上的信息栅格 |

## 已批准的页面（新页面先找这里的同类）

| 页面 | 文件 | 说明 |
|---|---|---|
| 订单确认 v4 | order-confirmation.html | 封闭式结账，编号分区，深色汇总卡里放商品和结账按钮 |
| 支付结果 v4 | payment-result.html | 状态 + 产品舞台 + 订单块 + 路线地图，16 种状态 |
| 共享订单块 | css/order-blocks.css、js/order-blocks.js、js/order-data.js | 商品行、配送信息、地址、路线地图、状态规则、弹窗、toast；新的订单类页面直接引用 |

## 订单状态的真实规则（qqty-service，做任何进度类设计前先看）

- 付款成功直接进入 pending_shipment；订单状态 paid 基本不出现。
- shipped → in_transit ⇄ customs_clearance → delivered：清关可以退回运输中，EMS 每 4 小时自动同步，派送中/异常都算 in_transit。所以清关不能做成固定一站。
- delivered → completed：客户点 Complete Order，或送达 15 天后自动确认。
- 详情接口返回整份订单：create_time、pay_time、ship_time、deliver_time 都能直接用；运输中和清关没有时间。
- Estimated Delivery 在生产里固定是发货时间 + 10 天，不分 EMS / DHL。

## 整站设计规矩（量得出来，不靠感觉）

设计感来自字体、字重、颜色、圆角、间距、网格一起守规矩。LB 首页实测：9 档字号、2 种字重、4 种文字色、几乎直角；我们 v3 订单详情实测：13 档字号（13/14/15/16/17 挤在一起）、7 种字重、14 种灰，所以“说不出的味道”、像模板。
交易页和账户页（`.u4` 作用域）只能用：
- **字号 7 档**：12 标签 · 14 辅助 · 16 正文 · 20 分区标题/重要值 · 24 状态 · 32 总额 · 48 页面标题（手机 32）
- **字重 3 种**：400 · 600 · 750
- **文字色**：ink、muted、蓝；深底上：白、白 64%、深底蓝；状态色只给圆点和退款红
- **圆角**：20 卡片/图片、8 小控件、胶囊按钮、圆点
- **间距**：8 · 16 · 24 · 32 · 48 · 64 · 96；**网格**：12 栏，24 间距（内容 8 栏 + 汇总 3 栏）
- **品牌亮点按流程限量**：大产品舞台只在支付成功页；路线地图只在 shipped / in_transit / customs_clearance；不放装饰数字；01/02 编号只用在按顺序填写的表单。
- **验收**：`node .claude/skills/lt-web-design/scripts/measure.js "page.html?s=STATE&now&norv" "#od"` 量页面里实际出现的字号、字重、圆角、颜色，超出上面的清单就不合格。

## 账户页 v4 语言（`css/account.css` 的 `.u4-*`；订单详情已按此重做，订单列表、售后三页待改）

- **第一屏是一个整体 `.od-cv`**：整宽圆角卡，地图铺满做底（`LT.route(el,addr,{at,img,left,mark,done})`：厦门→客户城市，走过的实线、没走的虚线），路线上的标记是**客户买的那只轮子**（白色圆盘里的产品抠图，运输中会慢慢转）；待付款只画虚线路线不放轮子，待发货轮子停在厦门，送达后停在客户城市。左边浮一张白卡 `.od-p`，从上到下：一行小字 meta → 状态标题（48px，最后一个词斜体）→ 生产状态句 → 操作（一个实心 + 一个描边，第三个起用 `.link`）→ 卡底的四站进度 `.trk`。取消、退款等终止状态用产品展台 `.stage` 做底，白卡收成内容高度并垂直居中（`.short`）。地图在白卡后面的部分淡出（mask），路线居中在白卡右边剩下的区域（`opt.left`）。
- **四站进度 `.trk`** 放在白卡底部：Paid card → Shipped box → In Transit/Customs Clearance truck → Delivered check；已经过的站点填蓝打勾，正在进行的那一站画蓝圈加光晕，没到的是灰圈；站与站之间用实线或虚线连接；预计送达拆成 “Estimated Delivery” 和日期两行。手机上地图在上，白卡上移压住地图下沿。
- 被否决（2026-12-21 同一天，按顺序）：深色照片横幅（“中等，普通”）；两个风格方向让用户挑（“你有点乱了”）；白底无展台的 Apple 风（“不对”）；照抄支付结果 hero、左列从上到下堆圆章 + 标题 + 句子 + 订单号 + 节点文字 + 三个按钮（“就是一堆数字和文字堆在一起，连icon都敷衍”）。v7 左文字、右大图、底下一排进度（“首屏左边光秃秃文字配合右边一张大图，还有那状态进度，真看不出什么设计”：三块各占一格，互不相干，就是模板感）。**教训：同类页面先用已通过的组件；一列里不超过三样东西；元素要组合成一个整体（叠层、共用一块底），不要左右分栏各放各的；信息能画成图（进度、路线）就画，图标只放在有意义的位置。**
- **主体 `.u4-grid`**：12 栏，左 8 栏内容、右 3 栏深色汇总卡 `.u4-sum`（sticky；标题 12px 大写蓝；行 14px；TOTAL COST 小标签在上、32px 总额在下；退款后 Refunded 浅红 + PAID）。
- **信息用“标签在上、值在下”的栅格 `.u4-facts`**（4 列或 2 列，对齐网格），不再用“左标签、右值”的长行——那是模板的标志。
- 分区 `.u4-sec`：细线分隔，20px 标题，不编号。商品行 `.u4-it`：120px 产品图，名称 16/600，属性 14。
- 手机：横幅照片铺满压暗；主操作整行，其余两个并排；节点 2×2。

## 售后的真实规则（qqty-service，做售后相关设计前先看）

- review_status：pending / approved / rejected。handle_status：pending、processing、pending_refund、refund_processing、completed、closed。
- 审核通过后：refund_only 和 return_refund → pending_refund（已发货的订单变成 refunding）；exchange、resend、repair → processing。
- 生产前端的标签表没有 pending_refund / refund_processing，会原样打印英文 key。原型里都显示 “Refunding”（生产订单状态里已有的词）。review_logs 的 start_processing 也没有生产标签，显示 “Processing”。
- 客户只能在 review 为 pending 时取消（Cancel Request），取消后变成 rejected + closed；生产里没有确认弹窗。
- 接口 `/website/after-sale/update-return-logistics` 已存在，但生产前端没有界面；只允许 return_refund + approved + pending_refund。原型在详情页加了 Return Logistics 表单（新界面、旧接口）。
- 详情接口返回原始售后文档：return_items 只有 item_id、product_name、return_quantity、unit_price，没有图片；图片要按 product_name 去关联订单的 orderItems。

## 工作流程

1. 先分类：这个界面属于上面哪种页面类型？列出要复用的已批准页面和组件。
2. 定文案和数据：从生产代码里抽出所有文案和状态，按状态列出来；涉及状态流转、时间、进度的设计，先到 qqty-service 查清状态怎么变、哪些字段真有值。设计前先从“第一次看到的用户能不能看懂”过一遍，图形必须配文字。
3. 写页面：HTML 引用 `site.css` 加本页 css；JS 里的数据用样例，但字段名和接口保持一致；每个状态都做出来，加一个评审用的状态切换条（`?s=STATE&now&norv`）。
4. 自查：`node --check js/*.js`；然后运行 `node .claude/skills/lt-web-design/scripts/shot.js <url…>`，要求输出 `errs []`；逐张看截图，包括桌面 1440、手机 390、每个状态和弹窗。重点检查：
   - 标题换行
   - class 是否与 cart.css / site.css 撞名（例如 `.pr`）
   - 手机步骤条是否只占一行
   - 浮动聊天按钮是否压住页脚
5. 交付：截图复制到 `lt-redesign/shots/<page>/`，用 DSF 2 拍摄；提交并推送到当前开发分支；把截图发给用户，并附上中文说明（做了什么、为什么、还有什么风险）。
6. 打磨这个技能：用户每次否决或批准一个做法，就回到这里更新“已被否决的做法”表，或把新组件加进组件表。技能和页面一起提交。

## 最终交付

全部页面确认后，统一打一个 HTML 原型加素材的压缩包（`lt-redesign/dist`）。不改 QQTY-NEW / QQTY-service / QQTY-Manage 仓库，除非用户要求。
