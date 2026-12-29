"""Zayra Tarot: render determinístico de um vídeo pôster (HTML + motor) no GitHub Actions. 08/12/2026.
Uso: python zayra_render.py <pasta> <nome>   (ex.: zayra/2026-12-08 03_escolha_carta)
<pasta>/videos.json → { nome: { html: "videos-poster/p08_x.html", voz: "audio/nome.mp3", musica: "musica/portal.mp3" } }
Opcionais: tamanho [1920, 1080]; sem "musica", o som de "voz" já está pronto e vai direto.
Captura quadro a quadro com render(i/30) (mesmo tempo da página com ?t=), ffmpeg 1080x1920 30 fps CRF 19 com a voz,
depois a música por baixo (voz -14 LUFS, música -25 LUFS com ducking). Saída: <nome>.mp4 na raiz."""
import asyncio, json, subprocess, sys, time, zlib
from pathlib import Path
from playwright.async_api import async_playwright

P = Path(sys.argv[1]).resolve(); N = sys.argv[2]; V = json.loads((P / 'videos.json').read_text(encoding='utf8'))[N]; FPS = 30


def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)


async def render():
    voz = P / V['voz']
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files']); pg = await b.new_page(viewport=dict(zip(('width', 'height'), V.get('tamanho', [1080, 1920]))))
        PL = V.get('player')   # player da semana (SET_T/PRONTO/DUR) ou vídeo pôster (render/__pronto/DURACAO)
        if PL: arq, q = PL.split('?'); await pg.goto((P / arq).as_uri() + '?' + q); await pg.wait_for_function('window.PRONTO===true', timeout=120000); assert not await pg.evaluate('window.ERRO||null')
        else: await pg.goto((P / V['html']).as_uri() + '?t=0&render'); await pg.wait_for_function('window.__pronto===true', timeout=120000)
        await pg.wait_for_load_state('networkidle'); await pg.wait_for_timeout(1500)
        d = await pg.evaluate('window.DUR' if PL else 'window.DURACAO'); n = int(d * FPS)
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', str(voz),
               '-filter_complex', '[1:a]apad[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
               '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'mudo.mp4']
        ff = subprocess.Popen(cmd, stdin=subprocess.PIPE); t0 = time.time()
        for i in range(n):
            await pg.evaluate(f'SET_T({i / FPS})' if PL else f'render({i / FPS})'); ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
            if i % 300 == 0: print(f'{i}/{n} quadros', flush=True)
        ff.stdin.close(); ff.wait(); await b.close()
    assert ff.returncode == 0, 'ffmpeg falhou'
    print(f'{N}: {n} quadros ({d:.1f}s) em {time.time() - t0:.0f}s', flush=True)


def mixa():
    m = P / V['musica']; d = dur('mudo.mp4'); dm = dur(m); h = zlib.crc32(N.encode())
    ini = (h // 7) % max(1, int(dm - d - 5)) if dm > d + 10 else 0
    fc = (f'[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,asplit=2[voz][sc];'
          f'[1:a]atrim=start={ini},asetpts=PTS-STARTPTS,aloop=loop=-1:size=2e9,atrim=0:{d:.3f},'
          f'loudnorm=I=-25:TP=-6,afade=t=in:d=1,afade=t=out:st={max(0, d - 1.5):.3f}:d=1.5[mus];'
          f'[mus][sc]sidechaincompress=threshold=0.03:ratio=5:attack=30:release=450:makeup=1[duck];'
          f'[voz][duck]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'mudo.mp4', '-i', str(m), '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', f'{N}.mp4'], check=True)
    print(f'{N}.mp4 com música {m.stem} a partir de {ini}s', flush=True)


asyncio.run(render())
if V.get('musica'): mixa()
else: Path('mudo.mp4').rename(f'{N}.mp4')   # som já veio pronto
