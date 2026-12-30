"""Vídeo do Guia: zoom por corte + textos. guia_render.py <pasta> <O1|O2>  -> <v>-guia.mp4 (1080x1920, para postar) e <v>-zap.mp4 (720x1280, API do WhatsApp: H.264 Main sem quadros B, AAC, faststart, menos de 16 MB)."""
import sys,json,subprocess as sp,cv2,numpy as np;from pathlib import Path
P=Path(sys.argv[1]);v=sys.argv[2];J=json.loads((P/'plano.json').read_text());N=J['quadros'];W,H=1080,1920
def le(n):
    i=cv2.imread(str(P/'txt'/n),cv2.IMREAD_UNCHANGED).astype(np.float32);return i[...,:3],i[...,3:]/255
T=[le(f'{i:03d}.png') for i in range(max(J['txt'])+1)];hd=le('head.png')
def poe(q,t,y):
    c,a=t
    if a.max()>0: s=q[y:y+c.shape[0]].astype(np.float32);q[y:y+c.shape[0]]=np.clip(c*a+s*(1-a)+.5,0,255).astype(np.uint8)
cap=cv2.VideoCapture(str(P/'entra.mp4'));sai=f'{v}-guia.mp4'
f=sp.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i',str(P/'entra.mp4'),'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','17','-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',sai],stdin=sp.PIPE)
k=0;E=1.875
for i in range(N):
    ok,q=cap.read();assert ok,i
    while k+1<len(J['cortes']) and J['cortes'][k+1]['q']<=i:k+=1
    c=J['cortes'][k];u=(i-c['q'])/max(1,c['n']-1);u=u*u*(3-2*u);x,y,w=[a+(b-a)*u for a,b in zip(c['r0'],c['r1'])];s=W/(w*E)
    M=np.float32([[s,0,-(x-w/2)*E*s],[0,s,-y*E*s]]);o=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_LANCZOS4 if s>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    if v=='O1':poe(o,hd,0)
    poe(o,T[J['txt'][i]],1500);f.stdin.write(o.tobytes())
f.stdin.close();assert f.wait()==0
z=f'{v}-zap.mp4';sp.run(['ffmpeg','-y','-v','error','-i',sai,'-vf','scale=720:1280:flags=lanczos','-c:v','libx264','-preset','slower','-profile:v','main','-level','3.1','-bf','0','-crf','21','-maxrate','2200k','-bufsize','4400k','-g','60','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','96k','-ac','1','-ar','48000','-movflags','+faststart','-map_metadata','-1',z],check=True)
for a in(sai,z):print(a,Path(a).stat().st_size/1e6,'MB',sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,profile,width,height,has_b_frames,nb_frames,sample_rate','-of','compact',a],capture_output=True,text=True).stdout)
assert Path(z).stat().st_size<15.5e6
