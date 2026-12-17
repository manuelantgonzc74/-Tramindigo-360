# Genera material sonoro con una semilla fija para que las muestras de ruido sean reproducibles.
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt
r=24000
rng=np.random.default_rng(34)
def encode(k,x):
 n=min(len(x)//5,2*r)
 t=np.linspace(0,np.pi/2,n)
 x=x.copy()
 x[:n]=x[:n]*np.sin(t)+x[-n:]*np.cos(t)
 x=x[:-n]
 x-=x.mean()
 x*=.085/np.std(x)
 x=np.tanh(x)
 print(k,len(x)/r,np.std(x))
 sp.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','ambient/'+k+'.ogg'],input=x.astype('<f').tobytes(),check=True)
for k in 'rain coffee-shop birds summer-night city waves fireplace storm wind train boat'.split():
 x=np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-i','originales/'+k+'.ogg','-t','66','-f','f32le','-ar',str(r),'-ac','1','-']),dtype='<f')
 encode(k,x)
N=42*r
def noise(lo,hi):
 return sosfilt(butter(3,[lo,hi],btype='bandpass',fs=r,output='sos'),rng.normal(size=N))
for i,k in enumerate(['white','pink','brown']):
 f=np.fft.rfftfreq(N,1/r)
 encode(k,np.fft.irfft(np.fft.rfft(rng.normal(size=N))/np.maximum(45,f)**(i/2)))
t=np.arange(N)/r
for k in ['library','keys','space']:
 x=noise(80,510)*.01
 if k=='space':
  x+=.15*noise(42,165)+sum(.012*np.sin(2*np.pi*t*f+np.sin(t*.5)) for f in [70,105.2,139.8,210.4])
 elif k=='library':
  x+=.003*noise(800,4000)
  for pos in [4,12,17,26,34,39]:
   u=t-pos
   x+=noise(400,5500)*(.045*np.exp(-(u/.13)**2)+.024*np.exp(-((u-.29)/.06)**2))
   for j in range(9):x+=.008*noise(2000,6000)*np.exp(-((u-1-j*.18)/.075)**2)
 else:
  for start in range(1,41,4):
   for j in range(16):
    p=int((start+j*.165+rng.random()*.07)*r);u=t[:2000]
    x[p:p+2000]+=np.exp(-u*80)*(.11*rng.normal(size=len(u))+.12*np.sin(6.283*rng.uniform(240,500)*u))
 encode(k,x)
