from content import tasks
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.graphics.barcode import qr
from reportlab.graphics import renderSVG
from reportlab.graphics.shapes import Drawing
review='https://search.google.com/local/writereview?placeid=ChIJB3H7ZshReQwRpWOB45-NzSo'
def create(folder):
 d=Drawing(240,240)
 d.add(qr.QrCodeWidget(review,barWidth=240,barHeight=240))
 renderSVG.drawToFile(d,str(folder/'feedback.svg'))
 c=canvas.Canvas(str(folder/'umzug-checkliste.pdf'),pagesize=A4,invariant=True)
 c.setTitle('Umzugscheckliste | Lamar Transport UG')
 c.setFillColorRGB(.07,.1,.15);c.rect(0,719,600,130,fill=1,stroke=0)
 c.setFillColorRGB(1,.75,.13);c.setFont('Helvetica-Bold',12);c.drawString(40,803,'LAMAR TRANSPORT    /    WOLFENBÜTTEL')
 c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',30);c.drawString(40,752,'Meine Umzugscheckliste')
 c.setFillColorRGB(.08,.12,.17);c.setFont('Helvetica',12);c.drawString(40,692,'Umzugstag __________________        Kontakt vor Ort __________________________')
 y=652
 for header,items in tasks:
  c.setFillColorRGB(1,.74,.12);c.rect(40,y-3,5,16,stroke=0,fill=1)
  c.setFillColorRGB(.07,.12,.16);c.setFont('Helvetica-Bold',15);c.drawString(57,y,header);y-=23
  for line in items:
   c.rect(43,y-1,10,10);c.setFont('Helvetica',11)
   assert len(simpleSplit(line,'Helvetica',11,480))==1
   c.drawString(66,y,line);y-=20
  y-=14
 assert y>48
 c.setFont('Helvetica',10);c.drawString(40,34,'Lamar Transport UG     /     0172 702 77 48     /     info@lamar-transport.de     /     lamar-transport.de')
 c.save()
