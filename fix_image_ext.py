"""
修复图片文件扩展名
将 .jpg 后缀的 SVG 文件重命名为 .svg，并更新数据库路径
"""
import os
import shutil
import pymysql

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def main():
    # 重命名文件
    for dir_path in ["assets/covers", "assets/avatars"]:
        full_dir = os.path.join(BASE_DIR, dir_path)
        if not os.path.exists(full_dir):
            continue
        for f in os.listdir(full_dir):
            if f.endswith(".jpg"):
                old = os.path.join(full_dir, f)
                new = os.path.join(full_dir, f.replace(".jpg", ".svg"))
                shutil.move(old, new)
                print(f"  {old} -> {new}")

    # 更新数据库路径
    conn = pymysql.connect(
        host="127.0.0.1", port=3306, user="root",
        password="123456", database="cloud_music", charset="utf8mb4",
    )
    cursor = conn.cursor()
    cursor.execute("UPDATE artists SET avatar_url = REPLACE(avatar_url, '.jpg', '.svg')")
    cursor.execute("UPDATE albums SET cover_url = REPLACE(cover_url, '.jpg', '.svg')")
    cursor.execute("UPDATE playlists SET cover_url = REPLACE(cover_url, '.jpg', '.svg')")
    cursor.execute("UPDATE songs SET cover_url = REPLACE(cover_url, '.jpg', '.svg')")
    conn.commit()
    cursor.close()
    conn.close()
    print("All paths and files updated to .svg!")


if __name__ == "__main__":
    main()
