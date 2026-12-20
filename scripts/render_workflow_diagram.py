# TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries.
"""Generate the original, explanatory workflow architecture image for the README."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
W,H=1800,1200
img=Image.new("RGB",(W,H),"#f4f6f9")
d=ImageDraw.Draw(img)
ink="#172333"; muted="#506176"; navy="#16243a"; blue="#2458b8"; pale="#eaf1ff"; line="#d2dce8"; white="#ffffff"; teal="#167450"
fonts="/usr/share/fonts/truetype/dejavu"
def f(n,b=False): return ImageFont.truetype(fonts+("/DejaVuSans-Bold.ttf" if b else "/DejaVuSans.ttf"),n)
def tx(x,y,t,n=25,c=ink,b=False):d.text((x,y),t,font=f(n,b),fill=c,anchor="lt")
def box(x,y,w,h,fill=white,outline=line,r=14):d.rounded_rectangle((x,y,x+w,y+h),radius=r,fill=fill,outline=outline,width=2)
def center(x,y,w,text,n=25,c=ink,b=True):d.text((x+w/2,y),text,font=f(n,b),fill=c,anchor="mt")
def arrow(x,y,to,colour="#7186a3"):
 d.line((x,y,to-15,y),fill=colour,width=4);d.polygon([(to,y),(to-14,y-8),(to-14,y+8)],fill=colour)
def down(x,y,to,colour="#7186a3"):
 d.line((x,y,x,to-15),fill=colour,width=4);d.polygon([(x,to),(x-8,to-14),(x+8,to-14)],fill=colour)
def pill(x,y,w,label,fill=pale,c=blue):
 box(x,y,w,38,fill,fill,8);center(x,y+9,w,label,17,c)
def stages(y,labels):
 x=74;gap=32;w=(1652-gap*(len(labels)-1))//len(labels)
 for i,(title,sub) in enumerate(labels):
  xx=x+i*(w+gap);box(xx,y,w,107,white,line,12);center(xx,y+21,w,title,24,ink);center(xx,y+59,w,sub,18,muted,False)
  if i<len(labels)-1:arrow(xx+w+4,y+53,xx+w+gap-4)
# Header
d.rectangle((0,0,W,156),fill=navy)
box(73,40,58,58,"#dce9ff","#dce9ff",12)
for k,length in enumerate([32,24,15]): d.rounded_rectangle((85,54+k*11,85+length,59+k*11),radius=1,fill=blue)
tx(147,36,"TaskFlow AI",45,white,True);tx(149,95,"ENTERPRISE OPERATIONS  /  WORKFLOW ARCHITECTURE",20,"#b8c9e0",True)
pill(1420,51,305,"INDEPENDENT SANDBOX","#2d466c","#f4f8ff")
# Source
box(74,181,1652,118,white,line)
tx(98,204,"PUBLIC REFERENCE DATA",19,blue,True);tx(98,239,"1,873 CFPB complaints",31,ink,True)
tx(660,218,"Historical financial-service cases inform examples.",24,muted)
tx(660,254,"Public source records remain separate from simulated workflows.",22,muted)
down(900,301,324)
# Lanes
tx(74,335,"01  Task & case management",31,ink,True);tx(74,375,"Internal operations  ·  Semiannual reviews  ·  Release dependencies",23,muted)
stages(416,[("Intake","Classify / route"),("Assign","Owner & SLA"),("Execute","Resolve blockers"),("Review","Evidence check"),("Close","Independent decision")])
tx(74,548,"02  Client onboarding & relationships",31,ink,True);tx(74,588,"Fictional client records  ·  Documentation controls  ·  Weekly follow-up",23,muted)
stages(630,[("Intake","Owner & target"),("Collect","Checklist receipt"),("Verify","Evidence / rework"),("Approve","Independent review"),("Activate","Record decision")])
down(900,742,775)
# Automation
box(74,782,1652,163,navy,navy,14)
tx(99,805,"WORKFLOW AUTOMATION CENTER",20,"#a6c2ef",True)
tx(99,839,"Operator-run controls",31,white,True)
labels=["Cycle generation","Review reminders","Client follow-ups","Exception scan","Release readiness"]
g=12;ww=(1600-(len(labels)-1)*g)//len(labels)
for i,v in enumerate(labels):
 x=99+i*(ww+g);box(x,887,ww,37,"#2c4262","#2c4262",7);center(x,897,ww,v,18,"#edf4ff",True)
down(900,947,977)
# result
for i,(title,sub1,sub2) in enumerate([("Execution history","Run status & outputs","Traceable local records"),("Control center","Exception & dependency risks","Human-controlled decisions"),("Operational impact","Measured output counts","Modeled ROI assumptions")]):
 x=74+i*560;box(x,985,532,143,white,line,12);tx(x+22,1006,title,26,blue,True);tx(x+22,1051,sub1,21,ink);tx(x+22,1083,sub2,21,muted)
tx(74,1154,"Local prototype  •  No external message delivery, live client verification or actual deployment.",21,muted)
img.save(Path(__file__).resolve().parents[1]/"docs/assets/workflow-architecture.png",optimize=True)
