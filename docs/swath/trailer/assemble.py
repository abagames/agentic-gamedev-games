# python3 assemble.py [out.mp4] [audio.wav] : cut the captured segments (cuts.json), lay any captions over them, join them, and add the soundtrack
# Each cut: (segment, first frame, last frame exclusive, [(caption, from, to) in the cut's own frames]).
import subprocess, os
FPS = 60
import json, sys
CUTS = [(c[0], c[1], c[2], []) for c in json.load(open('cuts.json'))['cuts']]
OUT = sys.argv[1] if len(sys.argv) > 1 else 'out/swath-trailer.mp4'
AUDIO = sys.argv[2] if len(sys.argv) > 2 else None
FADE = 8   # caption fade in/out, frames; not at a cut where the same caption carries on
os.makedirs('out/cuts', exist_ok=True)
parts = []
for i, (seg, a, b, caps) in enumerate(CUTS):
    n = b - a
    cmd = ['ffmpeg', '-v', 'error', '-y'] + (['-f', 'lavfi', '-i', f'color=c=0x05060c:s=1440x1050:r={FPS}'] if seg == 'black' else ['-framerate', str(FPS), '-start_number', str(a), '-i', f'frames/{seg}/%05d.png'])
    fc, last = [], '0:v'
    for k, (cap, f0, f1) in enumerate(caps):
        cmd += ['-loop', '1', '-framerate', str(FPS), '-i', f'captions/{cap}.png']
        s0, s1 = max(0, f0), min(n, f1)
        fades = []
        if f0 >= 0: fades.append(f'fade=t=in:st={s0 / FPS}:d={FADE / FPS}:alpha=1')
        if f1 <= n: fades.append(f'fade=t=out:st={(s1 - FADE) / FPS}:d={FADE / FPS}:alpha=1')
        fc.append(f'[{k + 1}:v]format=rgba' + ''.join(',' + f for f in fades) + f'[c{k}]')
        fc.append(f'[{last}][c{k}]overlay=0:0:enable=\'between(n,{s0},{s1 - 1})\':shortest=1[v{k}]')
        last = f'v{k}'
    if fc: cmd += ['-filter_complex', ';'.join(fc), '-map', f'[{last}]']
    out = f'out/cuts/{i:02d}-{seg}.mp4'
    cmd += ['-frames:v', str(n), '-c:v', 'libx264', '-preset', 'slow', '-crf', '8', '-pix_fmt', 'yuv420p', out]
    subprocess.run(cmd, check=True)
    parts.append(out)
with open('out/cuts/list.txt', 'w') as f:
    f.write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
total = sum(b - a for _, a, b, _ in CUTS)
# X: H.264 high profile, yuv420p, 60 fps, a high bitrate so the late waves' fine lines survive X's own re-encode
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'out/cuts/list.txt'] + (['-i', AUDIO, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000'] if AUDIO else []) + [
                '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-b:v', '20M', '-maxrate', '25M', '-bufsize', '40M',
                '-pix_fmt', 'yuv420p', '-r', str(FPS), '-movflags', '+faststart', OUT], check=True)
print('frames', total, 'seconds', round(total / FPS, 2))
