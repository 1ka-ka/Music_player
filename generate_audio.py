"""
生成示例音频文件（精简版）
生成短时长、低采样率的 WAV 文件作为示例音频
每首歌曲约 10-20 秒，采样率 22050Hz，确保快速生成
"""
import os
import struct
import wave
import math

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MUSIC_DIR = os.path.join(BASE_DIR, "assets", "music")

SAMPLE_RATE = 22050
CHANNELS = 1
SAMPLE_WIDTH = 2

# 55首歌曲的配置：基础频率、时长（秒）
song_configs = [
    (261.63, 15), (293.66, 16), (329.63, 14), (349.23, 17), (392.00, 18),
    (440.00, 18), (493.88, 19), (523.25, 17), (587.33, 17), (659.25, 16),
    (698.46, 15), (783.99, 17), (880.00, 18), (987.77, 13), (1046.50, 15),
    (261.63, 15), (293.66, 15), (329.63, 16), (349.23, 14), (392.00, 17),
    (440.00, 15), (493.88, 16), (523.25, 18), (587.33, 17), (659.25, 16),
    (698.46, 20), (783.99, 18), (880.00, 17), (987.77, 18), (1046.50, 20),
    (261.63, 18), (293.66, 16), (329.63, 15), (349.23, 17), (392.00, 16),
    (440.00, 17), (493.88, 16), (523.25, 17), (587.33, 17), (659.25, 16),
    (698.46, 20), (783.99, 18), (880.00, 17), (987.77, 18), (1046.50, 17),
    (261.63, 14), (293.66, 17), (329.63, 17), (349.23, 16), (392.00, 17),
    (440.00, 17), (523.25, 16), (659.25, 16),
]


def generate_melody(base_freq, duration):
    """生成一段简单旋律的音频样本"""
    # 音阶模式
    scales = [
        [0, 2, 4, 5, 7, 9, 11, 12],
        [0, 2, 3, 5, 7, 8, 10, 12],
        [0, 2, 4, 7, 9, 12, 9, 7],
        [0, 3, 5, 7, 10, 12, 10, 7],
    ]
    scale = scales[int(base_freq) % len(scales)]
    note_dur = min(1.5, duration / len(scale))
    samples = []
    remaining = duration

    for semitone in scale:
        if remaining <= 0:
            break
        freq = base_freq * (2 ** (semitone / 12.0))
        dur = min(note_dur, remaining)
        num = int(SAMPLE_RATE * dur)

        for i in range(num):
            t = i / SAMPLE_RATE
            # ADSR 包络
            env = 1.0
            if t < 0.02:
                env = t / 0.02
            elif t > dur - 0.05:
                env = max(0, (dur - t) / 0.05)

            val = 0.25 * env * (
                0.6 * math.sin(2 * math.pi * freq * t) +
                0.25 * math.sin(2 * math.pi * freq * 2 * t) +
                0.1 * math.sin(2 * math.pi * freq * 3 * t)
            )
            samples.append(max(-1.0, min(1.0, val)))
        remaining -= dur

    # 循环填充剩余时间
    while remaining > 0 and len(samples) > 0:
        fill = min(int(remaining * SAMPLE_RATE), len(samples))
        samples.extend(samples[:fill])
        remaining -= fill / SAMPLE_RATE

    return samples[:int(duration * SAMPLE_RATE)]


def main():
    os.makedirs(MUSIC_DIR, exist_ok=True)
    print(f"开始生成 {len(song_configs)} 个音频文件...")

    # 更新数据库中的时长和文件大小
    import pymysql
    conn = pymysql.connect(
        host='127.0.0.1', port=3306, user='root',
        password='123456', database='cloud_music', charset='utf8mb4',
    )
    cursor = conn.cursor()

    for i, (freq, duration) in enumerate(song_configs, 1):
        song_name = f"song_{i:03d}"
        wav_path = os.path.join(MUSIC_DIR, f"{song_name}.wav")

        print(f"  [{i:02d}/{len(song_configs)}] {song_name}.wav ({duration}s)...", end=" ")

        samples = generate_melody(freq, duration)

        with wave.open(wav_path, 'w') as wf:
            wf.setnchannels(CHANNELS)
            wf.setsampwidth(SAMPLE_WIDTH)
            wf.setframerate(SAMPLE_RATE)
            data = b''.join(struct.pack('h', int(s * 32767)) for s in samples)
            wf.writeframes(data)

        file_size = os.path.getsize(wav_path)
        print(f"({file_size / 1024:.0f}KB)")

        # 更新数据库：file_url 改为 .wav，更新 file_size 和 duration
        cursor.execute(
            "UPDATE songs SET file_url = %s, file_size = %s, duration = %s WHERE id = %s",
            (f"/music/{song_name}.wav", file_size, duration, i),
        )

    conn.commit()
    cursor.close()
    conn.close()

    print(f"\n完成！生成了 {len(song_configs)} 个 WAV 文件到 {MUSIC_DIR}")
    print("数据库已更新：file_url、file_size、duration")


if __name__ == '__main__':
    main()
