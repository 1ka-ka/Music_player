================================================================================
  CloudMusic Web Player — 技术学习教程 & C++客户端开发面试准备
================================================================================

本文档分三部分：
  Part 1 — 项目技术学习教程（核心架构、模块实现、端端联通、代码定位）
  Part 2 — 向HR介绍项目的专业稿子
  Part 3 — C++客户端开发岗位模拟面试（含追问和参考回答）


################################################################################
# PART 1 — 项目技术学习教程
################################################################################

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. 整体架构：前后端如何联通
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

架构图：

  浏览器 (React SPA)          FastAPI 后端             MySQL
  localhost:3000    ──HTTP──→  localhost:8080   ──SQL──→  cloud_music 库
       │                          │
       │  /api/v1/*               │  静态文件挂载
       │  /music/*                │  /covers/*  /avatars/*
       └──── Vite 代理 ───────────┘

关键联通机制：

A) 开发模式联通 — Vite 代理
   代码位置：frontend/vite.config.ts
   ┌─────────────────────────────────────────────────────┐
   │ server: {                                           │
   │   proxy: {                                          │
   │     '/api':   { target: 'http://localhost:8080' },  │
   │     '/music': { target: 'http://localhost:8080' },  │
   │   }                                                 │
   │ }                                                   │
   └─────────────────────────────────────────────────────┘
   原理：浏览器请求 localhost:3000/api/v1/songs/1 → Vite 拦截 → 转发到
         localhost:8080/api/v1/songs/1 → FastAPI 处理 → 返回 JSON

B) 生产模式联通 — FastAPI 托管前端构建产物
   代码位置：backend/main.py 末尾
   ┌─────────────────────────────────────────────────────┐
   │ frontend_dist = BASE_DIR / "frontend" / "dist"      │
   │ if frontend_dist.exists():                          │
   │     app.mount("/", StaticFiles(..., html=True))     │
   └─────────────────────────────────────────────────────┘
   原理：npm run build 生成静态 HTML/JS/CSS → FastAPI 直接托管
         浏览器访问 localhost:8080 → 返回 index.html → SPA 路由接管

C) 跨域问题 — CORS 中间件
   代码位置：backend/main.py
   ┌─────────────────────────────────────────────────────┐
   │ app.add_middleware(                                 │
   │     CORSMiddleware,                                 │
   │     allow_origins=CORS_ORIGINS,  # 允许的源         │
   │     allow_methods=["*"],                            │
   │ )                                                   │
   └─────────────────────────────────────────────────────┘
   为什么需要：开发时前端 3000 端口请求后端 8080 端口，属于跨域
   生产时不需要：前后端同源（都在 8080）

D) 数据格式转换 — snake_case → camelCase
   代码位置：frontend/src/api/index.ts
   ┌─────────────────────────────────────────────────────┐
   │ function toCamelCase(str) {                         │
   │   return str.replace(/_([a-z])/g, (_, c) =>        │
   │     c.toUpperCase());                               │
   │ }                                                   │
   │ // transformResponse 中递归转换所有键名             │
   └─────────────────────────────────────────────────────┘
   为什么需要：Python 惯例 snake_case（artist_name），JS 惯例 camelCase
         （artistName），在 Axios 拦截器中自动转换，两端各自保持惯例


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2. 后端核心模块
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

2.1 三层架构

  请求 → Router → Service → Model → MySQL
          参数校验   业务逻辑   ORM映射

Router 层 — backend/routers/
  职责：接收请求、参数校验、调用 Service、封装响应
  示例：backend/routers/search.py
  ┌─────────────────────────────────────────────────────┐
  │ @router.get("")                                      │
  │ def search(                                          │
  │   keyword: str = Query(..., min_length=1),           │
  │   type: str = Query("song", pattern="^(song|..)$"),  │
  │   limit: int = Query(30, ge=1, le=100),              │
  │   db: Session = Depends(get_db),                     │
  │ ):                                                   │
  │   result = SearchService.search(db, keyword, ...)    │
  │   return paginated(...)                              │
  └─────────────────────────────────────────────────────┘
  知识点：
  - Query() 声明式参数校验，FastAPI 自动生成 422 错误响应
  - Depends(get_db) 依赖注入，每个请求获取独立数据库会话
  - 统一响应格式 paginated()/success()/error()

Service 层 — backend/services/
  职责：业务逻辑、数据库查询、数据组装
  示例：backend/services/song_service.py 的 get_song_detail
  ┌─────────────────────────────────────────────────────┐
  │ row = (                                             │
  │   db.query(Song, Artist.name, Album.name)           │
  │     .join(Artist, Song.artist_id == Artist.id)      │
  │     .join(Album, Song.album_id == Album.id)         │
  │     .filter(Song.id == song_id)                     │
  │     .first()                                        │
  │ )                                                   │
  │ song, artist_name, album_name = row                 │
  └─────────────────────────────────────────────────────┘
  知识点：
  - JOIN 查询一次获取关联数据，避免 N+1 问题
  - isouter=True 相当于 LEFT JOIN，专辑可以为空

Model 层 — backend/models/
  职责：ORM 映射，定义表结构和约束
  示例：backend/models/song_playlist.py
  ┌─────────────────────────────────────────────────────┐
  │ class SongPlaylist(Base):                           │
  │   __tablename__ = "song_playlist"                   │
  │   song_id = Column(BigInteger, ForeignKey(...))     │
  │   playlist_id = Column(BigInteger, ForeignKey(...)) │
  │   __table_args__ = (                                │
  │     UniqueConstraint("song_id", "playlist_id"),     │
  │   )                                                │
  └─────────────────────────────────────────────────────┘
  知识点：
  - ForeignKey 定义外键关系
  - UniqueConstraint 联合唯一约束（同一歌曲不能重复加入同一歌单）

2.2 数据库连接管理

  代码位置：backend/database.py + backend/config.py
  ┌─────────────────────────────────────────────────────┐
  │ engine = create_engine(                             │
  │   DATABASE_URL,                                     │
  │   connect_args=DB_CONNECT_ARGS,  # auth_plugin_map  │
  │   pool_size=10,        # 连接池常驻 10 个连接       │
  │   max_overflow=20,     # 高峰时额外创建 20 个       │
  │   pool_recycle=3600,   # 连接存活 1 小时后回收      │
  │   pool_pre_ping=True,  # 使用前先 ping 检测有效性   │
  │ )                                                   │
  │                                                     │
  │ def get_db():                                       │
  │   db = SessionLocal()                               │
  │   try:                                              │
  │     yield db                                        │
  │   except Exception:                                 │
  │     db.rollback()   # 异常时回滚                    │
  │     raise                                           │
  │   finally:                                          │
  │     db.close()      # 请求结束释放连接              │
  └─────────────────────────────────────────────────────┘
  知识点：
  - 连接池：避免每次请求都创建/销毁 TCP 连接（三次握手开销大）
  - pool_pre_ping：MySQL 默认 8 小时断开空闲连接，pool_pre_ping
    在取连接时先发一个 SELECT 1 检测，失效则丢弃重建
  - rollback：操作中途异常时回滚未提交的事务，防止脏数据
  - auth_plugin_map：MySQL 8.0 默认用 caching_sha2_password 认证，
    需要 cryptography 库；通过映射为 mysql_native_password 绕过

2.3 音频流式播放（Range 请求）

  代码位置：backend/utils/stream.py
  这是本项目最核心的网络协议实现，涉及 HTTP/1.1 Range 规范。

  ┌─────────────────────────────────────────────────────┐
  │ # 浏览器请求头：                                    │
  │ # Range: bytes=0-1048575                            │
  │                                                     │
  │ # 解析 Range 头                                     │
  │ range_match = range_header.replace("bytes=", "")    │
  │ start = ... ; end = ...                             │
  │                                                     │
  │ # 返回 206 Partial Content                          │
  │ return StreamingResponse(                           │
  │   status_code=206,                                  │
  │   headers={                                         │
  │     "Content-Range": "bytes 0-1048575/5000000",     │
  │     "Content-Length": "1048576",                     │
  │     "Accept-Ranges": "bytes",                       │
  │   }                                                 │
  │ )                                                   │
  └─────────────────────────────────────────────────────┘

  完整流程：
  1. 浏览器发 GET /api/v1/songs/1/stream（无 Range 头）
     → 后端返回 200 + 完整文件 + Accept-Ranges: bytes
  2. 用户拖拽进度条到 2:00 位置
     → 浏览器发 GET + Range: bytes=2400000-（请求从 2:00 开始）
     → 后端返回 206 + 对应片段 + Content-Range 头
  3. 浏览器缓冲区不足时也会自动发 Range 请求

  知识点：
  - 206 状态码表示"部分内容"，配合 Range 实现断点续传/拖拽
  - 416 状态码表示"请求范围不满足"（start > file_size）
  - StreamingResponse 是生成器模式，边读文件边发送，不一次性加载到内存
  - GeneratorExit 处理：客户端断开时生成器被 GC，需捕获确保文件关闭


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3. 前端核心模块
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

3.1 状态管理 — Zustand

  代码位置：frontend/src/store/playerStore.ts
  Zustand 是极简状态管理库，相比 Redux 代码量少 80%。

  ┌─────────────────────────────────────────────────────┐
  │ export const usePlayerStore = create<PlayerState>(   │
  │   (set, get) => ({                                   │
  │     currentSong: null,                               │
  │     playlist: [],                                    │
  │     isPlaying: false,                                │
  │                                                     │
  │     play: (song, list) => {                          │
  │       if (list && list.length > 0) {                 │
  │         const index = list.findIndex(                │
  │           s => s.id === song.id                      │
  │         );                                          │
  │         set({ currentSong: song, playlist: list,     │
  │               currentIndex: index, isPlaying: true   │
  │         });                                         │
  │       }                                             │
  │     },                                              │
  │   })                                                │
  │ );                                                  │
  └─────────────────────────────────────────────────────┘

  知识点：
  - create() 创建全局 store，任何组件都能用 usePlayerStore() 读取
  - set() 更新状态并触发重渲染
  - get() 读取最新状态（解决闭包陷阱）

  持久化实现：
  ┌─────────────────────────────────────────────────────┐
  │ function persistState(state) {                       │
  │   localStorage.setItem(STORAGE_KEY,                 │
  │     JSON.stringify({ volume, playMode, playlist })) │
  │ }                                                   │
  │ // 每次状态变更后调用 persistState                   │
  └─────────────────────────────────────────────────────┘

3.2 音频播放引擎 — Howler.js + HTML5 Audio

  代码位置：frontend/src/components/PlayerBar/index.tsx
  这是前端最复杂的模块，涉及音频引擎、DOM 事件、React 生命周期。

  ┌─────────────────────────────────────────────────────┐
  │ const howl = new Howl({                              │
  │   src: [`/api/v1/songs/${currentSong.id}/stream`],   │
  │   html5: true,  // 关键：启用 HTML5 Audio           │
  │   volume,                                          │
  │   onend: () => {                                    │
  │     const mode = playModeRef.current;               │
  │     if (mode === 'loop') { howl.seek(0); howl.play(); }│
  │     else { next(); }                                │
  │   },                                                │
  │ });                                                 │
  └─────────────────────────────────────────────────────┘

  为什么用 html5: true？
  - Howler.js 默认用 Web Audio API，会把整个音频文件下载到内存
  - html5: true 改用 <audio> 元素，支持流式播放和 Range 请求
  - 只有 HTML5 Audio 模式才能配合后端的 Range 接口实现拖拽进度条

  Stale Closure 问题与解决：
  ┌─────────────────────────────────────────────────────┐
  │ // 错误写法：onend 里直接用 playMode                 │
  │ // 问题：onend 在创建时捕获 playMode 的值，         │
  │ //        之后切换模式，onend 里还是旧值             │
  │                                                     │
  │ // 正确写法：用 ref 保存最新值                       │
  │ const playModeRef = useRef(playMode);                │
  │ useEffect(() => { playModeRef.current = playMode; }) │
  │                                                     │
  │ onend: () => {                                      │
  │   const mode = playModeRef.current; // 读最新值     │
  │ }                                                   │
  └─────────────────────────────────────────────────────┘

  内存泄漏防护：
  ┌─────────────────────────────────────────────────────┐
  │ useEffect(() => {                                    │
  │   if (howlRef.current) {                             │
  │     howlRef.current.unload();  // 卸载旧实例        │
  │   }                                                 │
  │   const howl = new Howl({...});                      │
  │   howlRef.current = howl;                            │
  │                                                     │
  │   return () => {  // 组件卸载时清理                  │
  │     cancelAnimationFrame(rafRef.current);            │
  │     if (howlRef.current) howlRef.current.unload();   │
  │   };                                                │
  │ }, [currentSong?.id]);                               │
  └─────────────────────────────────────────────────────┘

3.3 进度条拖拽 — 自定义 Hook

  代码位置：frontend/src/components/PlayerBar/index.tsx 中的 useDragSlider

  ┌─────────────────────────────────────────────────────┐
  │ function useDragSlider(ref, onChange) {              │
  │   const [dragging, setDragging] = useState(false);   │
  │                                                     │
  │   useEffect(() => {                                  │
  │     if (!dragging) return;                           │
  │     const handleMove = (e) => {                      │
  │       const rect = ref.current.getBoundingClientRect();│
  │       const ratio = (e.clientX - rect.left) / width; │
  │       onChange(ratio);                               │
  │     };                                              │
  │     window.addEventListener('mousemove', handleMove);│
  │     window.addEventListener('mouseup', () =>         │
  │       setDragging(false));                           │
  │   }, [dragging]);                                    │
  │ }                                                   │
  └─────────────────────────────────────────────────────┘

  知识点：
  - mousedown 在进度条上触发 → 开始拖拽
  - mousemove 注册在 window 上（不是进度条），否则鼠标移出就丢失
  - mouseup 结束拖拽
  - getBoundingClientRect() 获取元素位置，计算比例

3.4 歌词解析与同步

  代码位置：frontend/src/utils/lyric.ts + frontend/src/components/LyricView/index.tsx

  ┌─────────────────────────────────────────────────────┐
  │ // LRC 格式：[mm:ss.xx]歌词文本                     │
  │ // 正则匹配时间标签                                 │
  │ const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/g │
  │                                                     │
  │ // 解析为 { time: 秒数, text: 歌词 } 数组           │
  │ // 按时间升序排列                                   │
  │                                                     │
  │ // 二分查找当前歌词行                               │
  │ function findCurrentLyricIndex(lyrics, currentTime) {│
  │   let low = 0, high = lyrics.length - 1;            │
  │   while (low <= high) {                              │
  │     const mid = Math.floor((low + high) / 2);       │
  │     if (lyrics[mid].time <= currentTime) low = mid+1;│
  │     else high = mid - 1;                             │
  │   }                                                 │
  │   return Math.max(0, high);                          │
  │ }                                                   │
  └─────────────────────────────────────────────────────┘

  知识点：
  - 二分查找 O(log n) 代替线性查找 O(n)，歌词可能有几百行
  - 性能优化：只在 activeIndex 变化时才 scrollIntoView，
    不在每帧 currentTime 更新时都滚动（LyricView 组件）


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4. 接口调用完整链路（以"播放一首歌"为例）
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

用户双击歌曲行 → 完整调用链：

1. 前端组件
   frontend/src/components/SongRow/index.tsx
   ┌──────────────────────────────────────┐
   │ const handlePlay = () => {            │
   │   play(song, songList);               │
   │ };                                    │
   └──────────────────────────────────────┘

2. Zustand Store
   frontend/src/store/playerStore.ts
   ┌──────────────────────────────────────┐
   │ play: (song, list) => {               │
   │   set({ currentSong: song,            │
   │         isPlaying: true, ... });      │
   │   persistState(...);                  │
   │ }                                     │
   └──────────────────────────────────────┘

3. PlayerBar 响应 currentSong 变化
   frontend/src/components/PlayerBar/index.tsx
   ┌──────────────────────────────────────┐
   │ useEffect(() => {                     │
   │   const howl = new Howl({             │
   │     src: [`/api/v1/songs/${id}/stream`],│
   │     html5: true,                      │
   │   });                                 │
   │   howl.play();                        │
   │ }, [currentSong?.id]);                │
   └──────────────────────────────────────┘

4. Howler 发起 HTTP 请求
   GET /api/v1/songs/1/stream → Vite 代理 → localhost:8080

5. FastAPI 路由
   backend/routers/song.py
   ┌──────────────────────────────────────┐
   │ @router.get("/{song_id}/stream")      │
   │ def stream_song(song_id, request, db):│
   │   song = SongService.get_song_detail()│
   │   file_path = get_audio_path(...)     │
   │   return stream_audio(file_path, req) │
   └──────────────────────────────────────┘

6. 流式响应
   backend/utils/stream.py
   → 读取文件 → 分块 yield → StreamingResponse → 浏览器接收 → 播放

7. 播放过程中
   → requestAnimationFrame 循环更新 currentTime
   → LyricView 根据 currentTime 二分查找当前歌词行
   → 进度条根据 currentTime/duration 计算百分比


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. 面试可能问到的 10 个项目相关问题及解答
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Q1: 你项目里前后端数据格式不一致是怎么处理的？
答：后端 Python 用 snake_case（artist_name），前端 JS 用 camelCase
（artistName）。我在 Axios 的 transformResponse 拦截器中做了递归的键名
转换，toCamelCase 函数用正则 /_([a-z])/g 匹配下划线+小写字母，替换为
大写字母。这样两端各自保持语言惯例，不需要手动映射。
代码位置：frontend/src/api/index.ts

Q2: 音频流播放是怎么实现的？为什么不用直接返回整个文件？
答：后端实现了 HTTP Range 请求规范。浏览器发 Range: bytes=start-end
请求头，后端解析后只返回对应片段，状态码 206，带上 Content-Range 头。
这样做的好处：1）支持拖拽进度条，浏览器只需请求目标位置的数据；
2）节省带宽，不用下载整个文件；3）大文件不会一次性加载到内存。
代码位置：backend/utils/stream.py

Q3: 你提到了 N+1 查询问题，具体是什么？怎么解决的？
答：N+1 问题是查询 N 条主记录后，对每条记录再发一次查询获取关联数据。
比如查 30 首歌，再对每首歌查一次歌手名，就是 1+30=31 次查询。
解决方案是用 SQL JOIN 一次查出所有数据：
db.query(Song, Artist.name).join(Artist, ...).all()
这样只需要 1 次查询。
代码位置：backend/services/song_service.py 的 get_song_detail

Q4: 数据库连接池是做什么的？你项目里怎么配置的？
答：每次 HTTP 请求都创建/关闭 MySQL 连接需要 TCP 三次握手，开销很大。
连接池维护一组常驻连接，请求来时从池中取，用完归还。我配置了
pool_size=10（常驻10个）、max_overflow=20（高峰最多30个）、
pool_recycle=3600（1小时回收防止 MySQL 断开）、pool_pre_ping=True
（使用前先检测连接是否有效）。
代码位置：backend/database.py

Q5: React 里怎么处理音频播放的内存泄漏？
答：Howler.js 创建的音频实例如果不卸载，切歌时会叠加播放。我在
useEffect 的依赖项用 currentSong?.id，每次切歌时先调用
howlRef.current.unload() 卸载旧实例，再创建新的。同时在
useEffect 的 cleanup 函数中也 unload，确保组件卸载时释放资源。
还要 cancelAnimationFrame 取消时间更新循环。
代码位置：frontend/src/components/PlayerBar/index.tsx

Q6: 什么是 Stale Closure？你在项目里怎么遇到的？
答：React 的 useEffect 闭包会捕获创建时的变量值。我在 Howl 的 onend
回调里用了 playMode 变量，但 onend 是创建时注册的，之后切换播放模式
onend 里还是旧值。解决方案是用 useRef 保存最新值：
const playModeRef = useRef(playMode)，每次 playMode 变化时更新
ref.current，onend 里读 ref.current 就能拿到最新值。
代码位置：frontend/src/components/PlayerBar/index.tsx

Q7: 搜索功能怎么处理竞态条件？
答：用户快速切换搜索类型（歌曲→歌手→专辑），如果第一个请求比第二个
慢返回，会覆盖正确结果。我用 AbortController 处理：每次发请求前
abort 上一个请求，并用 versionRef 计数器确保只处理最新请求的响应。
代码位置：frontend/src/pages/Search/index.tsx

Q8: 歌词同步是怎么实现的？
答：后端存储 LRC 格式歌词（[mm:ss.xx]文本），前端用正则解析为
{ time: 秒数, text: 歌词 } 数组并按时间排序。播放时用二分查找
O(log n) 定位当前行，只在行号变化时才触发 scrollIntoView 滚动，
避免每帧都滚动导致卡顿。
代码位置：frontend/src/utils/lyric.ts + frontend/src/components/LyricView/

Q9: 你项目的状态持久化是怎么做的？
答：用 Zustand 管理播放状态，关键状态变更时同步写入 localStorage。
启动时从 localStorage 恢复播放列表、音量、播放模式等。这样刷新页面
不会丢失播放状态。搜索历史也用同样的方式持久化。
代码位置：frontend/src/store/playerStore.ts 的 loadPersistedState/persistState

Q10: 你项目里 CORS 是怎么处理的？
答：开发时前端在 3000 端口，后端在 8080 端口，属于跨域请求。我在
FastAPI 中添加了 CORSMiddleware 中间件，allow_origins 设为允许的
前端地址。生产模式不需要 CORS，因为前后端同源（都由 8080 端口服务）。
代码位置：backend/main.py


################################################################################
# PART 2 — 向HR介绍项目的专业稿子
################################################################################

面试官您好，我介绍一下我的项目。

我做了一个在线音乐播放器，后端用 Python FastAPI 框架，前端用 React +
TypeScript，数据库用 MySQL。这个项目虽然技术栈不是 C++，但里面涉及
很多客户端开发的核心知识，比如网络协议、状态管理、资源生命周期等。

后端方面，我实现了 HTTP Range 请求规范来支持音频流式播放，这和下载器
的断点续传是同一个协议。数据库用了连接池管理，包括连接复用、超时回收、
存活检测，这些概念在客户端的网络连接管理里也是通用的。我还处理了
MySQL 8.0 的认证协议兼容问题。

前端方面，音频播放引擎的生命周期管理是我花时间最多的部分——包括实例
的创建和销毁、requestAnimationFrame 循环的启停、闭包陷阱的规避，
这些和 C++ 里的资源管理（RAII）思想是一致的。状态管理用了发布-订阅
模式，歌词同步用了二分查找算法，搜索功能处理了异步竞态条件。

整个项目从数据库设计、API 接口定义、前后端联通到最终交互，都是我
独立完成的，让我对"一个完整的软件系统是怎么跑起来的"有了深入理解。


################################################################################
# PART 3 — C++客户端开发岗位模拟面试
################################################################################

场景：某互联网公司校招，面试官（HR）与候选人对话

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
一、C++ 基础
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR: 你项目里用了资源管理，比如音频实例的创建和销毁。C++ 里一般怎么
    处理这种资源管理？

答: C++ 里用 RAII（Resource Acquisition Is Initialization）模式。
    资源的获取放在构造函数里，释放放在析构函数里，利用对象生命周期
    自动管理资源。比如我项目里 Howl 实例的 unload() 就相当于 C++ 的
    析构函数。在 C++ 里可以用智能指针 unique_ptr、shared_ptr 来自动
    管理，或者自己封装一个 Guard 类，构造时 acquire，析构时 release。

HR（追问）: unique_ptr 和 shared_ptr 的区别是什么？你项目里哪种场景
            更适合？

答: unique_ptr 是独占所有权，不能拷贝只能移动，开销小没有引用计数。
    shared_ptr 是共享所有权，内部有引用计数，可以拷贝，但有性能开销。
    我项目里音频实例同一时刻只有一个在用，不存在共享，所以用 unique_ptr
    更合适。如果是缓存场景，多个地方可能引用同一个资源，才用 shared_ptr。

HR: 你项目里用到了闭包，C++ 里有没有类似的东西？

答: C++11 有 lambda 表达式，和 JS 闭包类似，可以捕获外部变量。
    但 C++ lambda 需要显式声明捕获方式（值捕获 [=]、引用捕获 [&]），
    而 JS 是隐式闭包。我项目里遇到的 Stale Closure 问题，在 C++ 里
    如果用值捕获 [=] 也会遇到同样的问题——捕获的是创建时的值。
    C++ 里解决方式也类似：用指针或引用捕获最新值。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
二、网络编程
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR: 你项目里实现了 HTTP Range 请求，能讲讲这个协议吗？

答: HTTP Range 是 HTTP/1.1 的一个特性，允许客户端请求资源的部分内容。
    客户端发 Range: bytes=0-1023 请求头，服务器返回 206 状态码和
    Content-Range: bytes 0-1023/5000 响应头。我项目里音频播放就用
    这个协议：浏览器拖拽进度条时发 Range 请求，后端只返回对应片段，
    不用重新传输整个文件。断点续传也是同一个原理。

HR（追问）: 如果让你用 C++ 实现一个支持 Range 的 HTTP 服务器，你会
            怎么设计？

答: 核心就是解析 Range 头、定位文件偏移、分块发送。大致流程：
    1. 解析请求行和头部，提取 Range 字段
    2. 解析 "bytes=start-end" 得到起止位置
    3. 打开文件，seek 到 start 位置
    4. 循环 read + send，每次读 64KB 左右
    5. 设置响应头：Content-Range、Content-Length、206 状态码
    在 C++ 里可以用 mmap 把文件映射到内存，避免 read 系统调用的
    用户态/内核态拷贝开销，对大文件性能更好。

HR: 你项目里用了连接池，能讲讲连接池的原理吗？C++ 客户端开发里什么
    场景会用到？

答: 连接池的核心思想是复用连接，避免频繁创建/销毁的开销。TCP 三次握手
    需要一个 RTT，如果每次请求都新建连接，延迟很高。连接池维护一组
    已建立的连接，请求来时取一个，用完归还。我项目里配了 pool_size=10、
    max_overflow=20、pool_recycle=3600。
    C++ 客户端开发里，数据库连接、RPC 连接、HTTP 长连接都会用连接池。
    比如游戏客户端到服务器的 TCP 连接，IM 客户端的消息通道等。

HR（追问）: 连接池里的连接失效了怎么办？

答: 我项目里用了 pool_pre_ping，每次取连接时先发一个 SELECT 1 检测。
    如果失效就丢弃重建。在 C++ 里可以类似地用心跳检测：定期发一个
    轻量请求，超时无响应就标记失效。或者利用 TCP 的 keepalive 机制，
    设置 SO_KEEPALIVE 套接字选项，让操作系统自动检测死连接。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
三、操作系统
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR: 你项目里用 requestAnimationFrame 做时间更新，为什么不直接用
    setInterval？这和操作系统的定时器有什么关系？

答: requestAnimationFrame 是浏览器提供的 API，在每次屏幕刷新前
    执行回调，通常是 60fps（约 16.67ms 一次）。和 setInterval 相比，
    RAF 有三个优势：1）和屏幕刷新同步，不会出现丢帧或撕裂；
    2）页面不可见时自动暂停，节省 CPU；3）精度更高。
    对应到操作系统层面，setInterval 基于软件定时器（内核维护的定时器
    链表），RAF 基于显示子系统的垂直同步信号（VSync）。在 C++ 客户端
    开发里，游戏循环也是类似原理：用 WaitForVSync 或定时器驱动主循环。

HR: 你项目里流式响应是边读文件边发送的，这涉及到 I/O 模型。能讲讲
    同步 I/O 和异步 I/O 的区别吗？

答: 同步 I/O 是发起请求后阻塞等待完成，比如 read() 调用后线程挂起，
    数据就绪才返回。异步 I/O 是发起请求后立即返回，数据就绪后通过
    回调或事件通知。我项目里的 StreamingResponse 是同步模型——生成器
    里 f.read() 是阻塞的，但因为是分块读取（64KB），每次阻塞时间短。
    在 C++ 高性能服务器里，通常用异步 I/O：Linux 的 io_uring 或
    epoll + 非阻塞 socket，Windows 的 IOCP。这样单线程就能处理
    大量并发连接，不会因为一个慢客户端阻塞其他请求。

HR（追问）: epoll 和 select 的区别是什么？

答: 核心区别是事件通知机制不同。select 每次调用都要把所有 fd 从用户态
    拷贝到内核态，内核遍历所有 fd 检查就绪状态，复杂度 O(n)。
    epoll 用红黑树注册 fd，事件就绪时内核通过回调把 fd 加入就绪链表，
    epoll_wait 只返回就绪的 fd，复杂度 O(1)（就绪 fd 数量）。
    select 还有 1024 个 fd 的限制（FD_SETSIZE），epoll 没有这个限制。
    所以高并发场景下 epoll 性能远优于 select。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
四、项目核心功能的设计及实现
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR: 你项目里播放模式切换（顺序/随机/单曲循环）是怎么实现的？

答: 状态存在 Zustand store 的 playMode 字段里，UI 上点击按钮循环切换。
    关键在歌曲播放结束时的逻辑：我在 Howl 的 onend 回调里判断
    playMode——单曲循环就 seek(0) 重新播放，其他模式就调 next()。
    next() 里根据模式计算下一首的索引：随机模式用 Math.random()，
    顺序模式用 (index+1) % length。
    有个细节是 onend 回调存在闭包陷阱，我用 useRef 保存最新的
    playMode 值来解决这个问题。
    代码位置：frontend/src/store/playerStore.ts + PlayerBar/index.tsx

HR: 你项目里搜索功能的竞态条件是怎么处理的？如果不处理会怎样？

答: 用户快速切换搜索类型时，如果第一个请求比第二个慢返回，会覆盖
    正确结果，页面显示错误数据。我用两种机制处理：
    1）AbortController——每次发新请求前 abort 上一个，让服务端
       断开连接，旧请求的响应不会到达
    2）versionRef 计数器——每次请求递增版本号，响应回来时检查
       版本号是否匹配，不匹配就丢弃
    在 C++ 客户端开发里，比如搜索框输入联想词，也会遇到同样的问题，
    可以用任务 ID 或序列号来匹配请求和响应。
    代码位置：frontend/src/pages/Search/index.tsx

HR: 你项目的数据库是怎么设计的？为什么用多对多中间表？

答: 6 张表：artists、albums、songs、playlists、song_playlist、lyrics。
    核心关系是歌单和歌曲的多对多——一首歌可以属于多个歌单，一个歌单
    可以包含多首歌。用 song_playlist 中间表实现，额外加了 sort_order
    字段控制排序。还加了联合唯一约束 (song_id, playlist_id) 防止
    重复添加。这种设计在 C++ 客户端开发里也很常见，比如播放列表管理、
    标签系统等。
    代码位置：backend/models/song_playlist.py + init_db.sql

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
五、实用技术栈
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR: 你项目用了 FastAPI，它的依赖注入是什么意思？

答: FastAPI 的依赖注入是函数参数自动注入机制。比如 db: Session =
    Depends(get_db)，FastAPI 在调用路由函数前先执行 get_db() 获取
    数据库会话，请求结束后自动关闭。好处是：1）路由函数不关心会话
    创建细节；2）方便单元测试时替换为 mock；3）保证每个请求独立会话。
    在 C++ 里类似的概念是依赖注入容器，或者简单的构造函数注入——
    把数据库连接作为参数传入，而不是在函数内部创建。

HR: 你项目里 Zustand 的发布-订阅模式，C++ 里怎么实现？

答: Zustand 本质是观察者模式：store 数据变化时通知所有订阅的组件
    重新渲染。C++ 里可以用信号-槽机制（Qt 的 QObject::connect）、
    或者自己用 std::function + vector 实现一个简单的观察者：
    class Observable {
        vector<function<void(const Data&)>> callbacks;
        void subscribe(function<void(const Data&)> cb) { callbacks.push_back(cb); }
        void notify(const Data& data) { for (auto& cb : callbacks) cb(data); }
    };
    游戏引擎里也大量用这种模式：UI 监听玩家状态变化、网络模块监听
    连接状态变化等。

HR: 你项目用了 SQLAlchemy ORM，ORM 的优缺点是什么？

答: 优点：1）用面向对象的方式操作数据库，不用写 SQL 字符串；
    2）自动处理 SQL 注入防护（参数化查询）；3）切换数据库只需改
    连接串，业务代码不用改。
    缺点：1）复杂查询的性能不如手写 SQL；2）N+1 查询问题——
    我项目里就遇到过，后来改用 JOIN 解决；3）抽象泄漏——某些
    数据库特性 ORM 不支持，还是要写原生 SQL。
    在 C++ 客户端开发里，如果用 SQLite 做本地存储，也可以用 ORM
    框架（如 ODB），但性能敏感场景通常还是手写 SQL。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
面试结束 — HR 可能的总结性评价方向
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HR 想听到的关键信号：
1. 能把项目中的概念迁移到 C++ 领域（RAII、连接池、异步 I/O、观察者模式）
2. 遇到问题能说出原因和解决过程（Stale Closure、N+1、竞态条件）
3. 对底层原理有理解（TCP 连接开销、epoll vs select、VSync）
4. 回答有层次：是什么 → 为什么 → 怎么做 → C++ 里怎么对应

需要避免的：
1. 只说"用了 XX 技术"但不解释原理
2. 回答和岗位无关（比如大谈 React 虚拟 DOM，和 C++ 无关）
3. 夸大难度或声称独立实现了框架级别的功能
