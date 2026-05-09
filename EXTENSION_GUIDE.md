# 📖 项目扩展指南

本文档介绍如何向 CloudMusic Web Player 添加自己的音乐、图片、歌词等内容。

---

## 目录

- [资源文件命名规则](#资源文件命名规则)
- [添加一首新歌（完整流程）](#添加一首新歌完整流程)
- [添加歌手](#添加歌手)
- [添加专辑](#添加专辑)
- [添加歌单](#添加歌单)
- [添加歌词](#添加歌词)
- [替换占位图为真实图片](#替换占位图为真实图片)
- [用真实音频替换示例音频](#用真实音频替换示例音频)
- [数据库操作速查](#数据库操作速查)

---

## 资源文件命名规则

项目的静态资源存放在 `assets/` 目录下，后端通过 FastAPI 的 `StaticFiles` 挂载为 HTTP 静态文件服务。

| 目录 | URL 前缀 | 文件命名 | 示例 |
|------|---------|---------|------|
| `assets/music/` | `/music/` | `song_XXX.wav` | `song_001.wav` |
| `assets/covers/` | `/covers/` | `album_XX.svg` / `pl_XX.svg` / `default.svg` | `album_01.svg` |
| `assets/avatars/` | `/avatars/` | `artist_XX.svg` / `default.svg` | `artist_01.svg` |

数据库中存储的是 URL 路径（如 `/music/song_001.wav`），后端配置了 URL 到文件系统的映射。

### 支持的音频格式

| 格式 | 扩展名 | Content-Type | 说明 |
|------|--------|-------------|------|
| WAV | `.wav` | `audio/wav` | 当前示例使用，无损但体积大 |
| MP3 | `.mp3` | `audio/mpeg` | 推荐，体积小兼容性好 |
| OGG | `.ogg` | `audio/ogg` | 开源格式 |
| FLAC | `.flac` | `audio/flac` | 无损压缩 |

后端 `stream.py` 会根据文件扩展名自动设置正确的 Content-Type，支持所有上述格式。

### 支持的图片格式

| 格式 | 扩展名 | 说明 |
|------|--------|------|
| SVG | `.svg` | 当前占位图使用，矢量无损 |
| JPG | `.jpg` | 真实照片推荐格式 |
| PNG | `.png` | 需要透明背景时使用 |
| WebP | `.webp` | 现代格式，体积更小 |

> **注意**：更换图片格式后，数据库中的 URL 路径扩展名也要同步修改。

---

## 添加一首新歌（完整流程）

### 第 1 步：放入音频文件

将音频文件复制到 `assets/music/` 目录：

```
assets/music/song_056.mp3
```

> 命名建议：`song_XXX.扩展名`，XXX 为三位数编号，从当前最大编号+1 开始。

### 第 2 步：确认歌手和专辑已存在

```sql
-- 查看现有歌手
SELECT id, name FROM artists;

-- 查看现有专辑
SELECT id, name, artist_id FROM albums;
```

如果歌手或专辑不存在，先参照下方 [添加歌手](#添加歌手) / [添加专辑](#添加专辑) 创建。

### 第 3 步：插入歌曲记录

```sql
INSERT INTO songs (title, artist_id, album_id, duration, file_url, file_size, cover_url, is_hot)
VALUES ('新歌名', 1, 1, 240, '/music/song_056.mp3', 5800000, '/covers/album_01.svg', 0);
```

各字段说明：

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | ✅ | 歌曲名 |
| `artist_id` | ✅ | 歌手 ID，必须存在于 artists 表 |
| `album_id` | ❌ | 专辑 ID，可为 NULL（单曲） |
| `duration` | ✅ | 时长（秒），0 表示未知 |
| `file_url` | ✅ | 音频文件 URL，如 `/music/song_056.mp3` |
| `file_size` | ❌ | 文件大小（字节），0 表示未知 |
| `cover_url` | ❌ | 封面图 URL，NULL 时前端显示默认图 |
| `is_hot` | ❌ | 是否热门，0 或 1 |

### 第 4 步（可选）：添加歌词

```sql
-- 先查出新歌的 ID
SELECT id FROM songs WHERE title = '新歌名';

-- 插入歌词（LRC 格式）
INSERT INTO lyrics (song_id, lrc_content)
VALUES (56, '[00:00.00]新歌名 - 歌手名
[00:05.00]词：xxx
[00:07.00]曲：xxx
[00:16.00]第一行歌词
[00:23.00]第二行歌词');
```

### 第 5 步（可选）：加入歌单

```sql
-- 查看歌单
SELECT id, name FROM playlists;

-- 将歌曲加入歌单（song_id=56, playlist_id=1, 排在最后）
INSERT INTO song_playlist (song_id, playlist_id, sort_order)
VALUES (56, 1, 13);
```

### 第 6 步：验证

刷新浏览器页面即可看到新歌。如果后端使用了 `--reload` 模式，无需重启。

---

## 添加歌手

```sql
INSERT INTO artists (name, avatar_url, description)
VALUES ('新歌手', '/avatars/artist_13.svg', '歌手简介');
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | ✅ | 歌手名 |
| `avatar_url` | ❌ | 头像 URL，NULL 时前端显示默认头像 |
| `description` | ❌ | 简介 |

添加头像图片：将图片文件放入 `assets/avatars/` 目录，命名如 `artist_13.svg`（或 `.jpg` / `.png`），数据库中 `avatar_url` 填 `/avatars/artist_13.svg`。

---

## 添加专辑

```sql
INSERT INTO albums (name, artist_id, cover_url, publish_date, description)
VALUES ('新专辑', 1, '/covers/album_19.svg', '2024-01-01', '专辑简介');
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | ✅ | 专辑名 |
| `artist_id` | ✅ | 歌手 ID |
| `cover_url` | ❌ | 封面 URL |
| `publish_date` | ❌ | 发行日期，格式 `YYYY-MM-DD` |
| `description` | ❌ | 简介 |

添加封面图片：将图片放入 `assets/covers/` 目录，命名如 `album_19.svg`。

---

## 添加歌单

```sql
INSERT INTO playlists (name, cover_url, description, creator, play_count, is_recommend)
VALUES ('我的歌单', '/covers/pl_07.svg', '歌单描述', '系统', 0, 1);
```

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | ✅ | 歌单名 |
| `cover_url` | ❌ | 封面 URL |
| `description` | ❌ | 简介 |
| `creator` | ❌ | 创建者，默认"系统" |
| `play_count` | ❌ | 播放次数，默认 0 |
| `is_recommend` | ❌ | 是否推荐到首页，1=推荐，0=不推荐 |

向歌单添加歌曲：

```sql
-- 一次添加多首
INSERT INTO song_playlist (song_id, playlist_id, sort_order) VALUES
(1, 7, 1),
(3, 7, 2),
(7, 7, 3);
```

> `sort_order` 控制歌曲在歌单中的排列顺序，数字越小越靠前。

---

## 添加歌词

歌词使用标准 LRC 格式，每行格式为 `[mm:ss.xx]歌词文本`：

```sql
INSERT INTO lyrics (song_id, lrc_content)
VALUES (56, '[00:00.00]歌名 - 歌手
[00:05.00]词：xxx
[00:07.00]曲：xxx
[00:16.00]第一行歌词内容
[00:23.50]第二行歌词内容
[00:30.00]第三行歌词内容');
```

LRC 格式要点：

- 时间标签格式：`[分:秒.毫秒]`，毫秒可以是 2 位或 3 位
- 一行可以有多个时间标签：`[00:16.00][01:30.00]副歌` 表示两个时间点显示同一行
- 空行会被忽略
- 前端会自动按时间排序和高亮

---

## 替换占位图为真实图片

项目默认使用 SVG 渐变色块作为占位图。替换为真实图片的步骤：

### 1. 准备图片文件

| 类型 | 建议尺寸 | 建议格式 | 存放目录 |
|------|---------|---------|---------|
| 歌手头像 | 200x200 | JPG/PNG | `assets/avatars/` |
| 专辑封面 | 300x300 | JPG/PNG | `assets/covers/` |
| 歌单封面 | 300x300 | JPG/PNG | `assets/covers/` |

### 2. 放入文件

```
assets/avatars/artist_01.jpg    ← 替换 artist_01.svg
assets/covers/album_01.jpg      ← 替换 album_01.svg
assets/covers/pl_01.jpg         ← 替换 pl_01.svg
```

### 3. 更新数据库

```sql
-- 批量替换歌手头像扩展名
UPDATE artists SET avatar_url = REPLACE(avatar_url, '.svg', '.jpg') WHERE avatar_url LIKE '%artist_%';

-- 批量替换专辑封面扩展名
UPDATE albums SET cover_url = REPLACE(cover_url, '.svg', '.jpg') WHERE cover_url LIKE '%album_%';

-- 批量替换歌单封面扩展名
UPDATE playlists SET cover_url = REPLACE(cover_url, '.svg', '.jpg') WHERE cover_url LIKE '%pl_%';

-- 歌曲封面也同步更新
UPDATE songs SET cover_url = REPLACE(cover_url, '.svg', '.jpg') WHERE cover_url LIKE '%album_%';
```

### 4. 删除旧占位图（可选）

```bash
# 确认新图片正常后再删除
del assets\avatars\*.svg
del assets\covers\*.svg
```

---

## 用真实音频替换示例音频

### 1. 准备音频文件

将 MP3/WAV 文件放入 `assets/music/` 目录：

```
assets/music/song_001.mp3    ← 替换 song_001.wav
```

### 2. 更新数据库

```sql
-- 替换单首
UPDATE songs SET file_url = '/music/song_001.mp3', file_size = 5800000 WHERE id = 1;

-- 批量替换所有 .wav 为 .mp3
UPDATE songs SET file_url = REPLACE(file_url, '.wav', '.mp3');
```

### 3. 更新文件大小和时长

```sql
-- 单独更新某首歌的时长（秒）
UPDATE songs SET duration = 236 WHERE id = 1;
```

### 4. 删除旧 WAV 文件（可选）

```bash
# 确认新音频正常后再删除
del assets\music\*.wav
```

---

## 数据库操作速查

### 连接数据库

```bash
mysql -u root -p cloud_music
```

### 常用查询

```sql
-- 查看所有歌曲
SELECT id, title, artist_id, file_url FROM songs;

-- 查看某歌手的所有歌曲
SELECT s.id, s.title, a.name AS artist_name, s.file_url
FROM songs s JOIN artists a ON s.artist_id = a.id
WHERE a.name = '周杰伦';

-- 查看歌单中的歌曲
SELECT s.id, s.title, sp.sort_order
FROM songs s
JOIN song_playlist sp ON s.id = sp.song_id
WHERE sp.playlist_id = 1
ORDER BY sp.sort_order;

-- 查看哪些歌曲没有歌词
SELECT id, title FROM songs WHERE id NOT IN (SELECT song_id FROM lyrics);
```

### 重置数据库

```bash
# 重新导入 init_db.sql（会清空所有数据）
mysql -u root -p cloud_music < init_db.sql
```

### 重新生成示例资源

```bash
# 重新生成占位图
venv\Scripts\python.exe generate_placeholders.py

# 重新生成示例音频（同时更新数据库中的 file_url、file_size、duration）
venv\Scripts\python.exe generate_audio.py
```

> ⚠️ `generate_audio.py` 会覆盖 `assets/music/` 中的 WAV 文件并更新数据库，如果你已替换为真实音频请勿运行。
