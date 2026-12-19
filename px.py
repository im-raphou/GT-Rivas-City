import subprocess,math
def L(q):
 p=''.join(f'{453367+x/523*279} {4467507-y/580*309}\n' for x,y in q)
 pts=subprocess.check_output(['gdaltransform','-s_srs','EPSG:25830','-t_srs','EPSG:4326'],input=p.encode()).decode().splitlines()
 return [[round((lon+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-lat)*111132,2)] for lon,lat,*_ in [list(map(float,x.split())) for x in pts]]
if __name__=='__main__':
 for k,(x,y) in enumerate(L([(180,133),(224,70),(283,45),(331,74),(384,111),(434,151),(457,156),(359,137),(391,194),(353,189)])):
  print(k,x,y)
