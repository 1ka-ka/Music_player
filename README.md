# CloudMusic Web Player

基于 FastAPI + React + TypeScript 的在线音乐播放器，深色主题，参考网易云音乐风格。

---

## 技术栈

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Python | >= 3.10 | 运行时 |
| FastAPI | 0.115.0 | 异步 Web 框架 |
| SQLAlchemy | 2.0.35 | ORM |
| PyMySQL | 1.1.1 | MySQL 驱动 |
| Uvicorn | 0.30.0 | ASGI 服务器 |
| Pydantic | 2.9.0 | 数据校验 |

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 |
| TypeScript | 6.x | 类型安全 |
| Vite | 8.x | 构建工具 |
| Ant Design | 6.x | UI 组件库 |
| Zustand | 5.x | 状态管理 |
| Howler.js | 2.x | 音频引擎（HTML5 Audio 流式播放） |
| Framer Motion | 12.x | 动画 |
| Axios | 1.x | HTTP 请求 |
| Less | 4.x | CSS 预处理 |

### 数据库

MySQL >= 8.0，6 张表：artists、albums、songs、playlists、song_playlist、lyrics。

---

## 架构

### 整体

```
Browser (React SPA)  ←──HTTP/JSON──→  FastAPI (Uvicorn)  ←──SQL──→  MySQL
      │                                         │
      └── /music, /covers, /avatars (静态文件) ──┘
```

开发时：Vite dev server (3000) 代理 API 请求到后端 (8080)。
生产时：`vite build` 产物由 FastAPI 托管，只需运行后端。

### 后端三层架构

```
Router (routers/)     参数校验、响应封装
  │
Service (services/)   业务逻辑、数据库查询（JOIN 优化）
  │
Model (models/)       ORM 映射、表结构定义
```

- **Router** — 使用 FastAPI `Query` 做参数约束，调用 Service，封装统一响应
- **Service** — 核心业务逻辑，使用 JOIN 查询避免 N+1 问题
- **Model** — SQLAlchemy 声明式模型，定义外键和唯一约束

### 前端架构

```
App.tsx (React Router)
  └── Layout (侧边栏 + 内容区 + 播放栏)
        ├── Pages (React.lazy 懒加载)
        │     ├── Discover        发现页
        │     ├── Search          搜索页
        │     ├── PlaylistDetail  歌单详情
        │     ├── ArtistDetail    歌手详情
        │     └── AlbumDetail     专辑详情
        ├── PlayerBar             全局播放栏 (Howler.js)
        └── PlayQueue             播放列表抽屉

Store (Zustand)
  ├── playerStore    播放状态（localStorage 持久化）
  └── searchStore    搜索历史（localStorage 持久化）
```

### 设计决策

| 决策 | 说明 |
|------|------|
| snake_case → camelCase 自动转换 | 后端返回 `snake_case`，Axios `transformResponse` 递归转为 `camelCase`，前端代码保持 JS 惯例 |
| 流式音频播放 | 后端支持 HTTP Range 请求（206），Howler.js 用 HTML5 Audio 模式，支持拖拽进度条 |
| 状态持久化 | 播放列表、音量、播放模式通过 Zustand + localStorage 持久化 |
| 代码分割 | 页面组件 `React.lazy` + `Suspense` 懒加载 |
| 连接池 | `pool_pre_ping` 检测失效连接，`auth_plugin_map` 兼容 MySQL 8.0 认证，异常时自动 rollback |
| 统一响应 | 所有 API 返回 `{ code, message, data }`，错误响应携带正确 HTTP 状态码 |
| 音频 MIME 自动识别 | `stream.py` 根据文件扩展名自动设置 Content-Type（mp3/wav/ogg/flac） |

---

## 项目结构

```
music-player/
├── backend/                     Python 后端
│   ├── config.py               配置（环境变量覆盖）
│   ├── database.py             SQLAlchemy 引擎 + 会话
│   ├── main.py                 FastAPI 入口
│   ├── models/                 ORM 模型
│   ├── schemas/                Pydantic 序列化模型
│   ├── services/               业务逻辑
│   ├── routers/                API 路由
│   ├── utils/
│   │   ├── response.py         统一响应封装
│   │   └── stream.py           音频流播放（Range 请求）
│   └── requirements.txt        Python 依赖（5 个纯 Python 包）
├── frontend/                   React 前端
│   ├── src/
│   │   ├── api/                Axios 封装（含 snake→camel 转换）
│   │   ├── components/         12 个通用组件
│   │   ├── pages/              5 个页面（懒加载）
│   │   ├── store/              Zustand 状态管理
│   │   ├── styles/             Less 变量 + 全局样式
│   │   ├── types/              TypeScript 类型
│   │   └── utils/              工具函数
│   ├── vite.config.ts          Vite 配置（代理 + 别名）
│   └── package.json
├── assets/                      静态资源
│   ├── music/                  音频文件（.wav/.mp3）
│   ├── covers/                 封面图片（.svg/.jpg）
│   └── avatars/                头像图片（.svg/.jpg）
├── init_db.sql                 数据库初始化（建表 + 测试数据）
├── generate_audio.py           示例音频生成脚本
├── generate_placeholders.py    占位图生成脚本
├── start.bat                   一键启动脚本
├── EXTENSION_GUIDE.md          扩展指南（添加音乐/图片等）
└── README.md                   本文件
```

---

## 数据库设计

```
artists ──1:N──> songs
    │               │
    └──1:N──> albums ──1:N┘
                         │
playlists ──M:N──> songs (通过 song_playlist)
                         │
songs ──1:1──> lyrics
```

| 表 | 行数 | 说明 |
|----|------|------|
| artists | 12 | 歌手 |
| albums | 18 | 专辑 |
| songs | 55 | 歌曲 |
| playlists | 6 | 歌单 |
| song_playlist | 57 | 歌单-歌曲关联 |
| lyrics | 25 | LRC 歌词 |

---

## API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/recommend/playlists` | 推荐歌单 |
| GET | `/api/v1/recommend/new-songs` | 新歌速递 |
| GET | `/api/v1/recommend/artists` | 推荐歌手 |
| GET | `/api/v1/songs/{id}` | 歌曲详情 |
| GET | `/api/v1/songs/{id}/stream` | 音频流（Range） |
| GET | `/api/v1/songs/{id}/lyric` | 歌词 |
| GET | `/api/v1/artists/{id}` | 歌手详情 |
| GET | `/api/v1/artists/{id}/songs` | 歌手歌曲 |
| GET | `/api/v1/artists/{id}/albums` | 歌手专辑 |
| GET | `/api/v1/albums/{id}` | 专辑详情 |
| GET | `/api/v1/playlists` | 歌单列表（分页） |
| GET | `/api/v1/playlists/{id}` | 歌单详情 |
| GET | `/api/v1/search` | 搜索 |
| GET | `/api/v1/health` | 健康检查 |

完整文档：http://localhost:8080/docs

---

## 环境要求

| 工具 | 最低版本 | 验证 |
|------|---------|------|
| Python | 3.10 | `python --version` |
| Node.js | 18 | `node --version` |
| MySQL | 8.0 | `mysql --version` |
| npm | 9 | `npm --version` |

---

## 运行指南

### 方式一：本地首次配置并运行

#### 1. 安装基础环境

- **Python** https://www.python.org/downloads/ — 安装时勾选 **Add Python to PATH**
- **Node.js** https://nodejs.org/ — 下载 LTS 版本
- **MySQL** https://dev.mysql.com/downloads/installer/ — 安装 8.0，记住 root 密码

#### 2. 初始化数据库

```bash
mysql -u root -p
```

```sql
CREATE DATABASE cloud_music CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cloud_music;
SOURCE init_db.sql;
EXIT;
```

> MySQL 密码不是 `123456` 的，修改 `backend/config.py` 中的 `DB_PASS`，或设置环境变量 `DB_PASS`

#### 3. 安装依赖 + 生成资源

```bash
cd music-player

# 后端
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate    # macOS/Linux
pip install -r backend/requirements.txt

# 前端
cd frontend
npm install
cd ..

# 静态资源
python generate_placeholders.py
python generate_audio.py
```

#### 4. 启动

**双击 `start.bat`**（自动检测依赖、启动服务、打开浏览器）

或手动启动：

```bash
# 终端 1 — 后端
venv\Scripts\activate
uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload

# 终端 2 — 前端
cd frontend
npm run dev
```

访问 http://localhost:3000

### 后续使用

**双击 `start.bat`** 即可（已安装的依赖会自动跳过）。

或手动启动（同上 4.）。

或生产模式（无需前端开发服务器）：

```bash
cd frontend && npm run build && cd ..
venv\Scripts\activate
uvicorn backend.main:app --host 0.0.0.0 --port 8080
# 访问 http://localhost:8080
```

---

### 方式二：迁移 / 克隆到新文件夹后配置

迁移后需要重新做的（全局环境 Python/Node/MySQL 不需要重装）：

```bash
cd <新路径>/music-player

# 1. 虚拟环境（不可跨目录）
python -m venv venv
pip install -r backend/requirements.txt

# 2. 前端依赖（node_modules 不随项目迁移）
cd frontend && npm install && cd ..

# 3. 数据库（新机器需要）
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS cloud_music CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p cloud_music < init_db.sql

# 4. 静态资源
python generate_placeholders.py
python generate_audio.py

# 5. 启动
# 双击 start.bat 或手动启动
```

> `start.bat` 会自动检测虚拟环境和依赖是否存在，缺失时自动创建安装，所以直接双击也能完成大部分配置。

如果迁移后 MySQL 密码不同，修改 `backend/config.py` 中的 `DB_PASS`。

---

## 配置

后端配置文件 `backend/config.py`，所有项可通过环境变量覆盖：

| 配置项 | 环境变量 | 默认值 |
|--------|---------|--------|
| MySQL 主机 | `DB_HOST` | 127.0.0.1 |
| MySQL 端口 | `DB_PORT` | 3306 |
| MySQL 用户 | `DB_USER` | root |
| MySQL 密码 | `DB_PASS` | 123456 |
| 数据库名 | `DB_NAME` | cloud_music |
| 后端端口 | `SERVER_PORT` | 8080 |

前端配置 `frontend/vite.config.ts`：开发服务器端口 3000，API 代理到 8080。

---

## 常见问题

**Q: 启动后端报 `Can't connect to MySQL server`**
检查 MySQL 服务是否启动，`DB_PASS` 是否正确，`cloud_music` 库是否已创建。

**Q: 前端页面无数据**
访问 http://localhost:8080/api/v1/health 确认后端正常。

**Q: 音频无法播放**
检查 `assets/music/` 下是否有文件，数据库 `songs.file_url` 路径是否与实际文件名一致。

**Q: `start.bat` 卡在第 2 步**
删除 `venv` 文件夹后重新双击 `start.bat`。

**Q: 迁移后启动失败**
删除 `venv` 和 `frontend/node_modules`，重新双击 `start.bat`。

---

## 扩展指南

如何添加音乐、配图、歌词等，见 [EXTENSION_GUIDE.md](EXTENSION_GUIDE.md)。

## License

MIT
