"""
占位图片资源生成脚本
使用纯 Python 生成 SVG 格式的占位封面、头像图片
无需额外依赖，直接运行即可
"""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def generate_svg(width, height, color1, color2, text, output_path):
    """生成渐变色 SVG 图片"""
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:{color1}"/>
      <stop offset="100%" style="stop-color:{color2}"/>
    </linearGradient>
  </defs>
  <rect width="{width}" height="{height}" fill="url(#g)"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        font-family="Arial,sans-serif" font-size="14" fill="white" opacity="0.8">{text}</text>
</svg>'''
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(svg)


# 渐变色配置
album_colors = [
    ('#667eea', '#764ba2'), ('#f093fb', '#f5576c'), ('#4facfe', '#00f2fe'),
    ('#43e97b', '#38f9d7'), ('#fa709a', '#fee140'), ('#a18cd1', '#fbc2eb'),
    ('#fccb90', '#d57eeb'), ('#e0c3fc', '#8ec5fc'), ('#f5576c', '#ff6b6b'),
    ('#667eea', '#43e97b'), ('#4facfe', '#f093fb'), ('#fa709a', '#667eea'),
    ('#38f9d7', '#4facfe'), ('#fee140', '#fa709a'), ('#8ec5fc', '#e0c3fc'),
    ('#764ba2', '#667eea'), ('#f5576c', '#fccb90'), ('#00f2fe', '#43e97b'),
]

playlist_colors = [
    ('#ff6b6b', '#ee5a24'), ('#7bed9f', '#2ed573'), ('#70a1ff', '#1e90ff'),
    ('#ffa502', '#ff6348'), ('#a29bfe', '#6c5ce7'), ('#fd79a8', '#e84393'),
]

artist_colors = [
    ('#dfe6e9', '#b2bec3'), ('#ffeaa7', '#fdcb6e'), ('#fab1a0', '#e17055'),
    ('#81ecec', '#00cec9'), ('#a29bfe', '#6c5ce7'), ('#ff7675', '#d63031'),
    ('#74b9ff', '#0984e3'), ('#55efc4', '#00b894'), ('#fd79a8', '#e84393'),
    ('#636e72', '#2d3436'), ('#ffeaa7', '#fdcb6e'), ('#81ecec', '#00cec9'),
]


def main():
    # 生成专辑封面
    covers_dir = os.path.join(BASE_DIR, 'assets', 'covers')
    os.makedirs(covers_dir, exist_ok=True)
    for i in range(1, 19):
        c1, c2 = album_colors[(i - 1) % len(album_colors)]
        generate_svg(300, 300, c1, c2, f'Album {i:02d}',
                     os.path.join(covers_dir, f'album_{i:02d}.jpg'))
    # 默认封面
    generate_svg(300, 300, '#636e72', '#2d3436', 'Music',
                 os.path.join(covers_dir, 'default.jpg'))
    print(f'Generated 19 cover images in {covers_dir}')

    # 生成歌单封面
    for i in range(1, 7):
        c1, c2 = playlist_colors[(i - 1) % len(playlist_colors)]
        generate_svg(300, 300, c1, c2, f'Playlist {i:02d}',
                     os.path.join(covers_dir, f'pl_{i:02d}.jpg'))
    print(f'Generated 6 playlist cover images in {covers_dir}')

    # 生成歌手头像
    avatars_dir = os.path.join(BASE_DIR, 'assets', 'avatars')
    os.makedirs(avatars_dir, exist_ok=True)
    artist_names = [
        '周杰伦', '林俊杰', '陈奕迅', '邓紫棋', '薛之谦', '毛不易',
        '李荣浩', '华晨宇', '许嵩', '赵雷', '朴树', '五月天',
    ]
    for i, name in enumerate(artist_names, 1):
        c1, c2 = artist_colors[(i - 1) % len(artist_colors)]
        generate_svg(200, 200, c1, c2, name,
                     os.path.join(avatars_dir, f'artist_{i:02d}.jpg'))
    # 默认头像
    generate_svg(200, 200, '#636e72', '#2d3436', 'Artist',
                 os.path.join(avatars_dir, 'default.jpg'))
    print(f'Generated 13 avatar images in {avatars_dir}')

    print('All placeholder images generated!')


if __name__ == '__main__':
    main()
