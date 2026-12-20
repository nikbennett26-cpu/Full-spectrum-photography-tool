"""Usage: python extract_kodak_hoya.py kodak-w12.pdf hoya-intensifier.jpg (requires pymupdf and Pillow)."""
import fitz,sys,json,math,statistics
from PIL import Image
pdf,img=map(str,sys.argv[1:])
p=fitz.open(pdf)[0]
# The plot border and gridlines give axis endpoints in unrotated PDF coordinates.
left,right,top,bottom=686.081,137.921,99.6,476.4
def axis(pt):
 return (300+600*(left-pt.y)/(left-right),3*(bottom-pt.x)/(bottom-top))
paths=[d for d in p.get_drawings() if 1.91<(d['width'] or 0)<1.93 and len(d['items'])>1]
assert len(paths)==6
pts=[(axis(item[1]),axis(item[2])) for d in paths for item in d['items'] if item[0]=='l']
def kodak(lam):
 for (x,y),(v,w) in pts:
  if min(x,v)-.00005<=lam<=max(x,v)+.00005 and abs(x-v)>1e-6:
   od=y+(w-y)*(lam-x)/(v-x)
   return 10**(-min(3,max(0,od)))
 # It is off the top of the published chart in this gap: OD >=3, T <=0.1%.
 if 348<=lam<=490: return 0.001
 if 898<=lam<=900: return kodak(897)
 raise ValueError(lam)
pic=Image.open(img).convert('RGB')
assert pic.size==(1374,1025)
def hoya(lam):
 x=round(246+(lam-250)*(1137-246)/(737-250))
 hits=[y for y in range(87,781) if (lambda r,g,b:b>r+32 and b>g+26)(*pic.getpixel((x,y)))]
 if not hits:
  if lam<=330: return 0
  raise ValueError((x,lam))
 return max(0,min(1,(781.5-statistics.median(hits))/(781.5-86)))
def prior(l):
 return .9*math.prod(1-d*math.exp(-.5*((l-c)/w)**2) for c,w,d in [(741,8,.55),(749,8,.55),(807,10,.35),(879,12,.25)])
def ht(l):
 if l<=750:return hoya(l)
 a=min(1,(l-750)/25);a=a*a*(3-2*a)
 return hoya(750)*(1-a)+prior(l)*a
def flat(xs,fn):
 return [p for l in xs for p in (l,round(fn(l),6))]
out={'w12_wr2':flat(range(300,901,2),kodak),'hy_intensifier':flat(range(280,1101,2),ht)}
print(json.dumps(out))
