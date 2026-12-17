# Comprueba el número de páginas y el índice de la edición 3.8.1. Sus expectativas corresponden a
# ese PDF histórico.
import fitz
from PIL import Image
d=fitz.open('../Manual-Tramindigo-3.8.1.pdf')
assert len(d)==len(d.get_toc())==59
assert set(range(3,60))=={int(l['page'])+(l['kind']==1) for i in [1,35] for l in d[i].get_links()[1:]}
print(len(d),len(d.get_toc()),sum(len(p.get_links()) for p in d))
print([l.get('page') for l in d[1].get_links()])
im=Image.new('RGB',(6*160,10*228),'#ddd')
for i,p in enumerate(d):
 pix=p.get_pixmap(matrix=fitz.Matrix(.26,.26))
 im.paste(Image.frombytes('RGB',(pix.width,pix.height),pix.samples),(160*(i%6),228*(i//6)))
 for word in p.get_text('words'):
  if word[2]>594 or word[3]>841 or '�' in word[4]:print(i,word)
 if i in (1,13,16):p.get_pixmap(matrix=fitz.Matrix(.85,.85)).save('/tmp/p%d.png'%i)
im.save('/tmp/grid.png')
