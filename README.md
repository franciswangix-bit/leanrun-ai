# LeanRun AI 减脂打卡与跑步追踪 App

这是一个可部署的前后端完整 App：

- 黑色系移动端 UI
- 每日三餐图片上传与 AI 热量估算模拟
- 今日跑步截图上传与跑步数据识别模拟
- 月度饮食 / 跑步累计统计
- 减脂计划提交后刷新每日热量额度和周跑步目标
- JSON 文件持久化，无需数据库和第三方依赖

## 本地运行

```bash
python3 server.py
```

打开：

```text
http://127.0.0.1:8000
```

如需指定端口或对外监听：

```bash
HOST=0.0.0.0 PORT=8000 python3 server.py
```

## 数据与上传文件

运行后会自动创建：

```text
data/app_state.json      # App 持久化数据
data/uploads/            # 上传的三餐图片和跑步截图
```

重置演示数据：

```text
http://127.0.0.1:8000/api/reset
```

## API

- `GET /api/health`：健康检查
- `GET /api/state`：读取完整 App 状态
- `POST /api/state`：覆盖保存 App 状态
- `POST /api/plan`：提交减脂目标，刷新 AI 每日热量额度和跑步计划
- `POST /api/upload/meal`：上传三餐图片，字段：`meal` + `image`
- `POST /api/upload/run`：上传今日跑步截图，字段：`image`

## 部署建议

### 方案 A：普通服务器

```bash
HOST=0.0.0.0 PORT=8000 python3 server.py
```

然后用 Nginx / Caddy 反向代理到 `127.0.0.1:8000`。

### 方案 B：PaaS / 容器平台

平台启动命令设置为：

```bash
python3 server.py
```

并配置环境变量：

```text
HOST=0.0.0.0
PORT=<平台注入端口或 8000>
```

## 说明

当前“AI 识别热量”和“跑步截图识别”为模拟逻辑，已预留后端 API 入口。后续可以在 `server.py` 的 `analyze_meal` 与 `analyze_run` 中接入真实视觉模型 / OCR。
