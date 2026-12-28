import random as r,json
r.seed(815)
levels=[]
def split(free,sizes,paths):
 if not sizes:return paths
 a=min(free,key=lambda p:sum(q in free for q in adj(p)))
 def walk(path):
  if len(path)==sizes[0]:
   xs,ys=zip(*path)
   if max(xs)-min(xs)>2 or max(ys)-min(ys)>2:return
   return split(free-set(path),sizes[1:],paths+[path])
  for b in r.sample(adj(path[-1]),4):
   if b in free and b not in path:
    res=walk(path+[b])
    if res:return res
 return walk([a])
def adj(p):
 x,y=p
 return [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
for i in range(24):
 n=4 if i<6 else 5
 toys=[0,1,2,1,0,2,2,1,3,2,1,0][i%12]
 while True:
  board={(x,y) for x in range(n) for y in range(n)}
  blocks=r.sample(sorted(board),toys)
  sizes=[3]*(4 if n==4 else 6)
  while sum(sizes)<n*n-toys:
   j=r.randrange(len(sizes))
   if sizes[j]<5:sizes[j]+=1
  paths=split(board-set(blocks),sizes,[])
  if paths:
   r.shuffle(paths)
   levels.append([n,blocks,paths]);break
open('src/levels.js','w').write('const levels='+json.dumps(levels,separators=(',',':'))+';')
