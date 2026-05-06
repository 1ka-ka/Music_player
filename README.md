# 🎵 CloudMusic Web Player

基于 **FastAPI + React + TypeScript** 的在线音乐播放器，采用深色主题设计，参考网易云音乐 UI 风格。

游客模式开箱即用，无需登录即可畅听本地音乐库。

---

## ✨ 功能特性

| 模块 | 功能 |
|------|------|
| 🏠 发现页 | 推荐歌单网格、新歌速递列表、推荐歌手 |
| 🔍 搜索 | 关键词搜索歌曲/歌手/专辑，Tab 切换类型 |
| 🎵 播放器 | 播放/暂停/上下首/进度条拖拽/音量调节/播放模式切换 |
| 📋 播放列表 | 右侧抽屉式播放队列，支持切歌/删除/清空 |
| 🎤 歌词显示 | LRC 歌词逐行高亮滚动 |
| 📀 歌单详情 | 封面 + 信息 + 歌曲列表 + 播放全部 |
| 👤 歌手详情 | 头像 + 简介 + 热门歌曲 + 专辑列表 |
| 💿 专辑详情 | 封面 + 信息 + 歌曲列表 |
| 🎨 深色主题 | 网易云红主色调 + 毛玻璃效果 + 渐变背景 |

---

## 🛠 技术栈

### 后端
- **Python 3.13** + **FastAPI** — 高性能异步 Web 框架
- **SQLAlchemy** — ORM 数据库操作
- **PyMySQL** — MySQL 数据库驱动
- **Uvicorn** — ASGI 服务器

### 前端
- **React 18** + **TypeScript** — 类型安全的 UI 构建
- **Vite** — 极速开发与构建工具
- **Ant Design** — 企业级 UI 组件库
- **Zustand** — 轻量级状态管理
- **Howler.js** — 音频播放引擎（支持 HTML5 Audio 流式播放）
- **Framer Motion** — 流畅动画库
- **Axios** — HTTP 请求库

### 数据库
- **MySQL 8.0** — 存储歌曲、歌手、专辑、歌单、歌词等数据

---

## 📁 项目结构

```
music-player/
├── backend/                 # 后端 Python 代码
│   ├── config.py           # 配置（数据库、端口、CORS）
│   ├── database.py         # SQLAlchemy 引擎和会话
│   ├── main.py             # FastAPI 应用入口
│   ├── models/             # ORM 模型（Song, Artist, Album...）
│   ├── schemas/            # Pydantic 数据传输模型
│   ├── services/           # 业务逻辑层
│   ├── routers/            # API 路由层
│   └── utils/              # 工具（响应封装、音频流处理）
├── frontend/               # 前端 React 代码
│   ├── src/
│   │   ├── api/            # API 请求封装
│   │   ├── components/     # 通用组件
│   │   │   ├── PlayerBar/  # 底部播放栏
│   │   │   ├── PlayQueue/  # 播放列表抽屉
│   │   │   ├── SongList/   # 歌曲列表
│   │   │   ├── SongRow/    # 歌曲行
│   │   │   ├── PlaylistCard/ # 歌单卡片
│   │   │   ├── AlbumCard/  # 专辑卡片
│   │   │   ├── ArtistCard/ # 歌手卡片
│   │   │   ├── LyricView/  # 歌词显示
│   │   │   ├── SearchBox/  # 搜索框
│   │   │   ├── Layout/     # 主布局
│   │   │   ├── PageLoading/ # 骨架屏
│   │   │   └── EmptyState/ # 空状态
│   │   ├── pages/          # 页面组件
│   │   ├── store/          # Zustand 状态管理
│   │   ├── styles/         # 全局样式和变量
│   │   ├── types/          # TypeScript 类型定义
│   │   └── utils/          # 工具函数
│   └── vite.config.ts      # Vite 配置（代理、别名）
├── assets/                  # 静态资源
│   ├── music/              # 音频文件（WAV 格式）
│   ├── covers/             # 封面图片（SVG 渐变）
│   └── avatars/            # 头像图片（SVG 渐变）
├── init_db.sql             # 数据库初始化脚本
├── generate_audio.py       # 音频文件生成脚本
├── generate_placeholders.py # 占位图片生成脚本
├── start.bat               # Windows 一键启动脚本
└── build.bat               # Windows 构建脚本
```

---

## 🚀 快速开始

### 环境要求

| 工具 | 版本要求 |
|------|---------|
| Python | >= 3.10 |
| Node.js | >= 18 |
| MySQL | >= 8.0 |
| Git | 任意版本 |

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd music-player
```

### 2. 配置数据库

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE cloud_music CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 导入初始数据（含 12 位歌手、18 张专辑、55 首歌曲、6 个歌单、25 首歌词）
USE cloud_music;
SOURCE init_db.sql;
```

> 💡 如果你的 MySQL 密码不是 `123456`，请修改 `backend/config.py` 中的 `DB_PASS`。

### 3. 安装后端依赖

```bash
# 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 安装依赖
pip install -r backend/requirements.txt
```

### 4. 安装前端依赖

```bash
cd frontend
npm install
cd ..
```

### 5. 生成音频和图片资源

```bash
# 生成占位封面和头像图片
python generate_placeholders.py

# 生成示例音频文件（WAV 格式，约需 1-2 分钟）
python generate_audio.py
```

> 💡 如果你想使用自己的 MP3 音乐文件，将它们放入 `assets/music/` 目录，并更新数据库中 `songs` 表的 `file_url` 字段。

### 6. 启动服务

**方式一：一键启动（Windows）**
```bash
# 双击运行
start.bat
```

**方式二：手动启动**
```bash
# 终端 1 — 启动后端
venv\Scripts\activate
uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload

# 终端 2 — 启动前端
cd frontend
npm run dev
```

### 7. 访问应用

| 地址 | 说明 |
|------|------|
| http://localhost:3000 | 前端页面 |
| http://localhost:8080 | 后端 API |
| http://localhost:8080/docs | API 交互文档（Swagger） |

---

## 🎮 使用指南

### 游客模式

项目默认为**游客模式**，无需注册登录即可使用全部功能：

1. **浏览发现页** — 查看推荐歌单、新歌速递、推荐歌手
2. **搜索音乐** — 在搜索页输入关键词，支持搜索歌曲、歌手、专辑
3. **播放歌曲** — 双击歌曲行或点击播放按钮开始播放
4. **管理播放列表** — 点击底部播放栏的列表图标打开播放队列
5. **查看歌词** — 播放歌曲时，歌词会自动加载并滚动显示
6. **浏览详情** — 点击歌单/歌手/专辑卡片进入详情页

### 播放器操作

| 操作 | 说明 |
|------|------|
| 双击歌曲行 | 播放该歌曲 |
| 点击播放按钮 | 播放/暂停 |
| 点击进度条 | 跳转到指定位置 |
| 点击音量条 | 调节音量 |
| 点击播放模式按钮 | 切换顺序/随机/单曲循环 |
| 点击列表按钮 | 打开/关闭播放队列 |

### 添加自己的音乐

1. 将 MP3/WAV 文件放入 `assets/music/` 目录
2. 在数据库 `songs` 表中插入歌曲记录，`file_url` 设置为 `/music/你的文件名.mp3`
3. 关联 `artist_id` 和 `album_id` 到对应的歌手和专辑
4. 重启后端服务即可

---

## 🔧 配置说明

### 后端配置（`backend/config.py`）

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `DB_HOST` | 127.0.0.1 | MySQL 主机地址 |
| `DB_PORT` | 3306 | MySQL 端口 |
| `DB_USER` | root | MySQL 用户名 |
| `DB_PASS` | 123456 | MySQL 密码 |
| `DB_NAME` | cloud_music | 数据库名 |
| `SERVER_PORT` | 8080 | 后端服务端口 |

也可通过环境变量覆盖以上配置。

### 前端配置（`frontend/vite.config.ts`）

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `server.port` | 3000 | 前端开发服务器端口 |
| `proxy./api` | localhost:8080 | API 代理目标 |
| `proxy./music` | localhost:8080 | 音频文件代理 |

---

## 🏗 生产构建

```bash
# 构建前端
cd frontend
npm run build

# 启动生产服务（FastAPI 自动托管前端构建产物）
cd ..
venv\Scripts\activate
uvicorn backend.main:app --host 0.0.0.0 --port 8080
```

构建完成后，访问 http://localhost:8080 即可使用完整应用。

---

## 📊 数据库结构

```
artists (歌手)       ──1:N──> songs (歌曲)
albums (专辑)        ──1:N──> songs (歌曲)
playlists (歌单)     ──M:N──> songs (通过 song_playlist 关联表)
songs (歌曲)         ──1:1──> lyrics (歌词)
```

| 表名 | 记录数 | 说明 |
|------|--------|------|
| artists | 12 | 歌手信息 |
| albums | 18 | 专辑信息 |
| songs | 55 | 歌曲信息 |
| playlists | 6 | 歌单信息 |
| song_playlist | 57 | 歌单-歌曲关联 |
| lyrics | 25 | LRC 歌词 |

---

## 📝 API 接口一览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/recommend/playlists` | 推荐歌单 |
| GET | `/api/v1/recommend/new-songs` | 新歌速递 |
| GET | `/api/v1/recommend/artists` | 推荐歌手 |
| GET | `/api/v1/songs/{id}` | 歌曲详情 |
| GET | `/api/v1/songs/{id}/stream` | 音频流播放（支持 Range） |
| GET | `/api/v1/songs/{id}/lyric` | 歌曲歌词 |
| GET | `/api/v1/artists/{id}` | 歌手详情 |
| GET | `/api/v1/artists/{id}/songs` | 歌手歌曲 |
| GET | `/api/v1/artists/{id}/albums` | 歌手专辑 |
| GET | `/api/v1/albums/{id}` | 专辑详情 |
| GET | `/api/v1/playlists` | 歌单列表（分页） |
| GET | `/api/v1/playlists/{id}` | 歌单详情 |
| GET | `/api/v1/search` | 搜索（歌曲/歌手/专辑） |
| GET | `/api/v1/health` | 健康检查 |

---

## 📄 License

MIT License
