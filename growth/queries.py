"""Compare two local Search Console query exports, German or English CSV."""
import csv,sys,re
def read(path):
 with open(path,encoding='utf-8-sig',newline='') as f:
  head=f.readline()
  f.seek(0)
  rows=csv.reader(f,delimiter=max(',;\t',key=head.count))
  titles=[s.lower().strip() for s in next(rows)]
  def col(names):
   return next(i for i,s in enumerate(titles) if any(n in s for n in names))
  try:
   q,c,m,p=[col(n) for n in [('query','queries','suchanfragen','suchanfrage'),('klicks','clicks'),('impression',),('position',)]]
  except StopIteration:
   raise SystemExit('CSV mit Suchanfragen, Klicks, Impressionen und Position benötigt.')
  result={}
  for row in rows:
   if not row:continue
   key=row[q].lower().strip()
   if 'lamar' in key:continue
   if re.search('wolfenb(ü|ue|u)ttel|braunschweig|salzgitter',key):
    result[key]=(int(row[c]),int(row[m]),float(row[p].replace(',','.')))
  return result
if __name__=='__main__':
 if len(sys.argv)!=3:raise SystemExit('python3 queries.py vorher.csv aktuell.csv')
 old,now=map(read,sys.argv[1:])
 print('Regionale Suchanfragen ohne Firmennamen · nach Impressionen')
 for query,(clicks,impr,pos) in sorted(now.items(),key=lambda x:-x[1][1])[:30]:
  diff='kein Vorwert'
  if query in old:
   c,i,p=old[query]
   diff=f'Klicks {clicks-c:+}, Impressionen {impr-i:+}, Positionsgewinn {p-pos:+.1f}'
  ctr=f'{clicks/impr:.1%}' if impr else '–'
  print(f'{query} | {clicks} Klicks | {impr} Impressionen | CTR {ctr} | Ø {pos:.1f} | {diff}')
 print('Im aktuellen Export fehlende regionale Suchanfragen:',len(old.keys()-now.keys()))
