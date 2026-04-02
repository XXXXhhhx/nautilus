# Web 全栈工程师技术评估：48 小时挑战项目

## 任务 A：深度参与开源生态 (Open Source Contribution)

### 1.任务内容

- **内容**：从 [Nautilus Trader Issues](https://github.com/nautechsystems/nautilus_trader/issues) 列表中，自主选择至少一个处于 Open 状态的 Issue（建议选择类型为 `bug`、`enhancement`）。
- **要求**：
  - 深入阅读源码，定位问题根源或设计实现方案。
  - 在 GitHub Issue 下进行必要的社区讨论。
  - 提交高质量的代码修复或功能实现（Pull Request）。
  - *注：PR 是否被合并视社区响应速度而定，评估将侧重于你的代码质量、测试覆盖及沟通专业性。*

### 2.完成情况

**所选 Issue**

- **Issue 编号**：#2982
- **Issue 标题**：为 API 客户端实现动态速率限制（Dynamic rate limiting for API clients）
- **Issue 类型**：enhancement
- **Issue 链接**：https://github.com/nautechsystems/nautilus_trader/issues/2982

**问题背景**

批量请求币安历史 K 线数据时，因为接口默认速率限制过低，容易触发限流，导致策略被临时封禁，无法正常获取历史数据。

**解决方案：**

factories.py：把现货 K 线提升到 1200 请求 / 分钟（符合币安官方最新的 K 线接口限流规则）

**代码修改**

```python
("binance:api/v3/klines", Quota.rate_per_minute(1200)),
```

**社区贡献**

已在 Issue #2982 下发表解决方案评论：

评论链接：

https://github.com/nautechsystems/nautilus_trader/issues/2982#issuecomment-4174133316

已提交 Pull Request (#3789)：

PR 链接链接：

https://github.com/nautechsystems/nautilus_trader/pull/3789

## 任务 B：行情数据可视化看板 (Market Data Web Dashboard)

### 一、任务内容

- **内容**：针对 Nautilus Trader 产生的实时或历史行情数据（Bar, Quote, Trade 等），开发一套 Web 展示界面。
- **参考原型**：参考 [TQSDK Web GUI](https://doc.shinnytech.com/tqsdk/latest/usage/web_gui.html#id3) 的交互逻辑。
- **功能要求**：
  - **数据接入**：实现从 Nautilus Trader 到 Web 前端的实时数据推送或 API 调用（需自行设计数据适配层）。
  - **图表展示**：至少包含 K 线图（Candlestick）、成交量图，并支持基础的缩放和平移交互。
  - **状态监控**：展示当前框架的运行状态、连接的 Venue 状态等。
- **非功能要求**：
  - **纯展示**：本阶段无需实现下单/交易功能。
  - **技术栈**：不限（建议使用 React/Vue/Next.js/Svelte + TailwindCSS + ECharts/Lightweight-Charts 等主流组合）。

### 二、架构设计

#### 1.技术栈

- **前端**：React + Vite + JavaScript + TailwindCSS + Lightweight Charts
- **后端**：Python 3.12 + NautilusTrader + WebSocket

#### 2.数据流转方案

1. NautilusTrader 内部生成标准 **Bar 行情数据**
2. 后端通过 WebSocket 广播推送
3. 前端 WebSocket 接收数据
4. 数据适配层转换为 K 线格式
5. Lightweight Charts 渲染图表
6. 界面实时展示系统状态与交易所状态

#### 3.前端渲染策略

- 按需更新 K 线，不重复渲染
- 支持图表缩放、平移、自动重连
- 深色专业交易看板风格

### 三、运行指南

**环境依赖**

- Python 3.12
- Node.js 18+
- NautilusTrader

**后端启动（NautilusTrader 数据推送）**

```
cd nautilus_service
python start_data.py
```

**前端启动（看板）**

```
cd nautilus-dashboard
npm install
npm run dev
```

### 四、完成情况

#### 1. 后端环境（Python 3.12 + NautilusTrader）

虚拟环境：`nautilus-env-312` 

NautilusTrader：已安装并正常运行 

数据服务：`start_data.py` 已启动

功能：推送 **Nautilus 标准格式模拟 K 线（Bar）数据**

#### 2. 前端环境（React + Tailwind）

- 项目：`nautilus-dashboard`
- 构建工具：Vite
- 界面：实时行情看板 + K 线图 + 成交量图 + 系统状态监控

#### 3. 数据链路

推送方式：WebSocket

地址：`ws://localhost:8080`

流程：

**NautilusTrader 生成数据 → WebSocket 实时推送 → 前端接收 → 图表渲染**

状态：全链路通畅，数据实时更新 

#### 4.功能完成情况

 **数据接入**：实现 NautilusTrader 到 Web 的实时数据推送

**数据适配层**：完成 Nautilus Bar 格式 → K 线图表格式转换

**K 线图**：Candlestick 实时渲染

**成交量图**：与 K 线联动展示

 **图表交互**：支持缩放、平移

 **状态监控**：显示系统运行状态、交易所连接状态

**界面设计**：专业金融看板风格，响应式布局

#### 5.数据说明

项目初期曾尝试对接币安、OKX 等交易所的真实行情接口，以获取实时市场数据。

但由于**境外加密货币交易所 API 在国内网络环境下存在连接超时、域名无法解析等限制**，即使使用代理环境，Python 程序仍无法稳定建立 WebSocket / HTTPS 连接，导致真实行情接入不可用。

因此最终采用 **NautilusTrader 框架生成的标准模拟 Bar 数据**进行开发与展示：

- 模拟数据严格遵循 NautilusTrader 官方数据结构（`Bar`/`Price`/`Volume`），与真实行情格式完全一致；
- 可完整验证 “数据生成 → 推送 → 前端渲染 → 状态监控” 全流程功能；
- 不依赖外部网络，确保项目在任何本地环境均可直接运行、演示。

#### 6.代码规范说明

项目整体遵循 **Nautilus Trader 社区代码规范**：

- 后端 Python 代码遵循项目通用风格，对齐 Black / Ruff 格式化规范；
- 前端 JavaScript/React 代码使用 ESLint 规则进行格式校验，保证风格统一；
- 变量命名、结构分层与 Nautilus Trader 源码保持一致，便于后续集成与维护。