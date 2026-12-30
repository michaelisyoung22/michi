# 승용차 여섯 종, 버스 세 종, 소형 트럭을 거리장으로 깎고 유리·등화·틈새선은 표면에 투영해 public/m/cars.bin 하나로 묶는다. +X가 앞, 단위 m.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from figures import *
from multiprocessing import Pool
KIND=dict(
 sedan=dict(L=4.75,W=1.83,H=1.45,nose=.27,rear=.13,rakeF=.15,rakeR=.14,B=.9),
 hatch=dict(L=4.1,W=1.76,H=1.5,nose=.24,rear=.02,rakeF=.15,rakeR=.09,B=.92),
 suv=dict(L=4.6,W=1.88,H=1.7,nose=.26,rear=.015,rakeF=.12,rakeR=.07,B=1.04),
 kei=dict(L=3.4,W=1.48,H=1.76,nose=.17,rear=.01,rakeF=.13,rakeR=.03,B=1.0),
 van=dict(L=4.95,W=1.9,H=1.94,nose=.13,rear=.01,rakeF=.13,rakeR=.03,B=1.05),
 jpntaxi=dict(L=4.4,W=1.7,H=1.73,nose=.21,rear=.02,rakeF=.14,rakeR=.06,B=1.0))
def curve(pts,s):
    X=np.linspace(-3.4,3.4,1361);p=sorted(pts);y=np.interp(X,[a for a,_ in p],[b for _,b in p]);k=np.arange(-40,41)*.005;g=np.exp(-(k/s)**2);y=np.convolve(np.pad(y,40,'edge'),g/g.sum(),'valid')
    sl=np.gradient(y,X);q=1/np.sqrt(1+np.minimum(sl*sl,16));return lambda x:(np.interp(x,X,y),np.interp(x,X,q))
# 표면에 투영하는 조각, 상자, 바퀴
def tools(f,G,wide=.55,tol=.02):
    def cast(o,dr,n=70):
        P=o.copy();t=np.zeros(len(P))
        for _ in range(n):
            d=f((P+dr*t[:,None]).astype(F));t=t+np.clip(d,-.05,.3)*.8
        return P+dr*t[:,None],np.abs(d)<tol
    def patch(c4,axis,col,n=6,m=4,off=.006,sgn=1):
        # c4: 투영면에서 네 귀. axis z: (x,y), x: (z,y)
        u,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m+1));u=u.ravel()[:,None];v=v.ravel()[:,None];c=np.array(c4,float);q=(c[0]*(1-u)+c[1]*u)*(1-v)+(c[3]*(1-u)+c[2]*u)*v
        if axis=='z':o=np.stack([q[:,0],q[:,1],np.full(len(q),1.3*sgn)],1);dr=np.array([0,0,-sgn],float)
        elif axis=='y':o=np.stack([q[:,0],np.full(len(q),2.4),q[:,1]],1);dr=np.array([0,-1.,0])
        else:o=np.stack([np.full(len(q),3.*sgn),q[:,1],q[:,0]],1);dr=np.array([-sgn,0,0],float)
        P,ok=cast(o,dr);N=grad(f,P.astype(F),.015);P=P+N*off;T=[]
        for j in range(m):
            for i in range(n):
                a=j*(n+1)+i;T+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        T=np.array(T);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);fl=(fn*N[T[:,0]]).sum(1)<0;T[fl]=T[fl][:,::-1]
        T=T[ok[T].all(1)];ex=np.linalg.norm(P[T]-P[T].mean(1,keepdims=True),axis=2).max(1);T=T[ex<wide];C=np.tile(np.array(col,float),(len(P),1));G.append([P,N,T,C])
    def solid(P,T,col):
        P=np.array(P,float);T=np.array(T);V=P[T];n=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];G.append([V.reshape(-1,3),np.repeat(n,3,0),np.arange(len(T)*3).reshape(-1,3),np.tile(np.array(col,float),(len(T)*3,1))])
    def bx(c,h,col):
        P=[[c[0]+a*h[0],c[1]+b*h[1],c[2]+d*h[2]] for a in(-1,1) for b in(-1,1) for d in(-1,1)];solid(P,[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)],col)
    # 바퀴: 타이어, 림, 다섯 갈래 살
    def wheels(wx,w,R,s5=5):
      for a in wx:
          for s in(1,-1):
              n=18;z1=(w-.035)*s;pr=[(.60,-.02,(150,152,155)),(.64,.0,(24,24,25)),(.93,.004,(26,26,27)),(1.,-.03,(22,22,23)),(1.,-.2,(18,18,19))];an=np.arange(n+1)/n*2*np.pi
              for (r0,d0,_),(r1_,d1,c) in zip(pr,pr[1:]):
                  P=[[a+np.cos(t)*r*R,R+np.sin(t)*r*R,z1+d*s] for r,d in((r0,d0),(r1_,d1)) for t in an];T=[]
                  for i in range(n):T+=[(i,i+1,i+n+2),(i,i+n+2,i+n+1)] if s>0 else [(i+1,i,i+n+2),(i+n+2,i,i+n+1)]
                  solid(P,[t[::-1] for t in T],c)
              P=[[a,R,z1-.075*s]]+[[a+np.cos(t)*.6*R,R+np.sin(t)*.6*R,z1-.075*s] for t in an];solid(P,[(0,i+1,i+2) if s>0 else (0,i+2,i+1) for i in range(n)],(38,39,41))
              for i in range(5):
                  t=i*2*np.pi/5+.3;c,q=np.cos(t),np.sin(t);v=lambda r,h,d:[a+c*r*R-q*h,R+q*r*R+c*h,z1+d*s];P=[v(.05,-.035,-.03),v(.62,-.022,-.012),v(.62,.022,-.012),v(.05,.035,-.03)];solid(P,[(0,1,2),(0,2,3)] if s>0 else [(0,2,1),(0,3,2)],(176,178,181))
              P=[[a,R,z1-.012*s]]+[[a+np.cos(t)*.17*R,R+np.sin(t)*.17*R,z1-.02*s] for t in an[::2]];solid(P,[(0,i+1,i+2) if s>0 else (0,i+2,i+1) for i in range(n//2)],(150,152,155))
    return cast,patch,solid,bx,wheels
def car(name,L,W,H,nose,rear,rakeF,rakeR,B):
    X=lambda t:L/2-t*L;w=W/2;R=.33 if name!='kei' else .29;wx=[X(.185),X(.81)]
    low=curve([(X(-.02),B-.2),(X(.0),B-.17),(X(.03),B-.12),(X(nose*.5),B-.05),(X(nose),B),(X(1-rear),B+.03),(X(.985),B-.02 if rear>.05 else B),(X(1.0),B-.12)],.05)
    up=curve([(X(nose-.03),B-.06),(X(nose),B),(X(nose+rakeF),H-.07),(X(nose+rakeF+.09),H-.005),(X(nose+rakeF+.2),H),(X(1-rear-rakeR-.12),H-.012),(X(1-rear-rakeR),H-.07),(X(1-rear),B),(X(1.02),B-.06)],.07)
    def f(p):
        x,y,z=p.T;az=A(z);t=(L/2-x)/L
        # 위에서 본 모양: 앞뒤가 둥글게 좁아진다
        pl=.085*np.clip((.14-t)/.14,0,1)**2+.05*np.clip((t-.88)/.12,0,1)**2
        side=w*(.955+.045*st(y,.25,.55)-.05*st(y,B-.2,B+.05))-.012*np.exp(-((y-B+.17)/.035)**2)*0+.012*st(y,B-.2,B-.17)-pl
        T_,q=low(x);fr=X(0)-.55*np.clip(y-.52,0,1)**2-.05*(y<.4)*0-.13*(az/w)**3;bk=X(1)+.05*(y-.6)**2*3+.08*(az/w)**4
        d=si(si((y-T_+.045*(az/w)**3)*q,az-side,.10),si(x-fr,bk-x,.06),.11);d=si(d,.2-y,.05)
        U,q2=up(x);hw=w*.94-(y-B)*.27;c=si((y-U-.02*(1-(az/w)**2))*q2,az-hw,.09);c=si(c,B-.25-y,.02);c=np.maximum(c,np.maximum(x-X(nose-.03),bk+.02-x));d=su(d,c,.035)
        for a in wx:
            r=np.hypot(x-a,y-R);d=su(d,np.maximum(np.maximum(A(r-R-.075)-.018,az-side-.012),side-.1-az)+(y<.2)*.1,.02);d=np.maximum(d,-np.maximum(r-R-.055,w-.3-az))
        # 범퍼 아래 흡기구
        return np.maximum(d,-np.maximum(np.maximum(A(y-.36)-.07,az-w*.55),X(0)-.07-x))
    lo=(X(1)-.08,.12,-w-.08);hi=(X(0)+.08,H+.08,w+.08);sh=lambda P,N,o,e:np.clip(255*(.34+.66*o**.7)*(1+.04*e),0,255)[:,None]*np.ones(3)
    shell=bake(f,lo,hi,.024,2300,sh,1.);G=[]
    cast,patch,solid,bx,wheels=tools(f,G)
    gl=(20,27,33);dk=(17,18,20);g0,g1=B+.045,H-.105
    fa=lambda y:X(nose+.012+rakeF*(y-B)/(H-.07-B)+.028);ra=lambda y:X(1-rear-.012-rakeR*(y-B)/(H-.07-B)-.03);mid=X(nose+rakeF+.19)
    r1=ra(g1) if name in('hatch','sedan') else ra(g1)+.0;split=X(1-rear-rakeR-.1) if name!='sedan' else None
    for s in(1,-1):
        cuts=[(fa(g0),fa(g1),mid+.045,mid+.045)]+([(mid-.045,mid-.045,ra(g0)+.02,ra(g1)+.02)] if split is None or name in('hatch','kei') else [(mid-.045,mid-.045,split+.05,split+.05),(split-.05,split-.05,ra(g0)+.02,ra(g1)+.02)])
        for a,b,c_,d_ in cuts:patch([(a,g0),(c_,g0),(d_,g1),(b,g1)],'z',gl,5,4,.006,s)
        ln_=lambda a,b,wd=.007:patch([(a[0]-wd,a[1]),(a[0]+wd,a[1]),(b[0]+wd,b[1]),(b[0]-wd,b[1])],'z',dk,1,7,.004,s)
        x0=X(nose+.02);xr=split if split and name not in('hatch','kei') else X(1-rear*.4-.15);xr=min(xr,mid-.62)
        for xx in(x0,mid,max(xr,wx[1]+.18)):ln_((xx,.32),(xx,g0-.01))
        patch([(x0,.315),(max(xr,wx[1]+.18),.315),(max(xr,wx[1]+.18),.329),(x0,.329)],'z',dk,12,1,.004,s)
        patch([(fa(g0)+.03,g0-.028),(ra(g0)-.02,g0-.028),(ra(g0)-.02,g0-.012),(fa(g0)+.03,g0-.012)],'z',(150,152,154) if name!='kei' else dk,14,1,.007,s)
        for xx in(mid+.17,max(xr,wx[1]+.18)+.17):
            P,_=cast(np.array([[xx,B-.115,1.3*s]]),np.array([0,0,-s],float));bx((xx,B-.115,P[0,2]+.018*s),(.085,.014,.014),(150,151,152))
        P,_=cast(np.array([[fa(g0)-.06,B+.07,1.3*s]]),np.array([0,0,-s],float));zz=P[0,2]
        bx((fa(g0)-.05,B+.045,zz+.05*s),(.02,.02,.07),dk);me=bake(lambda p:ell(p,(fa(g0)-.04,B+.12,zz+.16*s),(.06,.085,.115)),(fa(g0)-.2,B-.05,min(zz-.05*s,zz+.36*s)),(fa(g0)+.1,B+.25,max(zz-.05*s,zz+.36*s)),.03,70,lambda P,N,o,e:np.full((len(P),3),236.)*(.72+.28*(N[:,1:2]>-.3)))
        shell_extra.append(me)
        # 전조등·후미등은 앞면에서 옆면까지 감싼다
        y0=B-.36 if name not in('van','kei','jpntaxi') else B-.40;hh=.12
        patch([(.42*w*s,y0+.03),(.86*w*s,y0+.01),(.86*w*s,y0+hh+.015),(.42*w*s,y0+hh)],'x',(232,234,232),5,2,.006,1);patch([(.5*w*s,y0+.05),(.62*w*s,y0+.05),(.62*w*s,y0+hh-.02),(.5*w*s,y0+hh-.02)],'x',(120,126,132),2,1,.012,1)
        patch([(X(.012),y0+.02),(X(.055),y0+.06),(X(.06),y0+hh+.02),(X(.02),y0+hh+.02)],'z',(226,206,170),3,2,.006,s)
        t0=B-.24 if rear>.05 else B-.38;t1=t0+(.13 if rear>.05 else .31)
        patch([(.5*w*s if rear>.05 else .68*w*s,t0),(.88*w*s,t0),(.88*w*s,t1),(.5*w*s if rear>.05 else .7*w*s,t1)],'x',(158,18,16),4,3,.006,-1);patch([(X(.99),t0),(X(.955),t0+.03),(X(.96),t1),(X(.985),t1)],'z',(150,20,18),2,2,.006,s)
    patch([(-w*.76,B+.035),(w*.76,B+.035),(w*.60,H-.085),(-w*.60,H-.085)],'x',gl,8,5,.006,1);patch([(-w*.72,B+(.06 if rear>.05 else .08)),(w*.72,B+(.06 if rear>.05 else .08)),(w*.58,H-.11),(-w*.58,H-.11)],'x',gl,8,4,.006,-1)
    for z in(-.3,.28):bx((X(nose+.012),B+.03,z),(.02,.008,.24),dk)
    gy=B-.35 if name not in('van','kei','jpntaxi') else B-.39;patch([(-w*.4,gy-.02),(w*.4,gy-.02),(w*.42,gy+.12),(-w*.42,gy+.12)],'x',(24,25,27),6,3,.006,1)
    for i in range(4):patch([(-w*.38,gy+.005+i*.03),(w*.38,gy+.005+i*.03),(w*.38,gy+.014+i*.03),(-w*.38,gy+.014+i*.03)],'x',(128,130,132),6,1,.012,1)
    patch([(-.09,gy+.02),(.09,gy+.02),(.09,gy+.09),(-.09,gy+.09)],'x',(196,198,200),2,1,.017,1)
    patch([(-w*.5,.29),(w*.5,.29),(w*.5,.43),(-w*.5,.43)],'x',(20,21,22),5,1,.004,1);patch([(-.26,.45),(.26,.45),(.26,.55),(-.26,.55)],'x',(236,236,230),2,1,.016,1);patch([(-.26,.55),(.26,.55),(.26,.66),(-.26,.66)],'x',(236,236,230),2,1,.012,-1);patch([(-w*.7,.24),(w*.7,.24),(w*.7,.36),(-w*.7,.36)],'x',(28,29,30),5,1,.005,-1)
    patch([(X(nose*.12),-w*.68),(X(nose*.12)-.012,-w*.68),(X(nose*.12)-.012,w*.68),(X(nose*.12),w*.68)],'y',dk,1,8,.004)
    wheels(wx,w,R)
    bx((0,.24,0),(L*.44,.05,w*.8),(20,20,21))
    return name,[shell]+shell_extra,G
BIG=dict(bus=dict(L=10.6,W=2.44,H=3.1),minibus=dict(L=7.,W=2.06,H=2.7),decker=dict(L=11.2,W=2.5,H=4.35),truck=dict(L=5.,W=1.74,H=1.97))
def bigcar(name,L,W,H):
    w=W/2;F0=L/2;cab=name=='truck';R=.33 if cab else .42 if name=='minibus' else .48;x1=F0-1.42 if cab else -F0;wx=[F0-.78,-F0+1.15] if cab else [F0-(1.5 if name=='minibus' else 2.5),-F0+(1.6 if name=='minibus' else 2.7)]
    def f(p):
        x,y,z=p.T;az=A(z);rk=(.34 if cab else .1)*np.clip(y-1.05,0,9)*(1 if cab else .6)+.07*(az/w)**4
        d=si(si(x-(F0-rk),x1-x,.1),si(y-H,.36-y,.1),.16);d=si(d,az-w+.035*np.clip(y-1.2,0,9)*(1 if cab else .35),.13)
        for a in wx:
            if a<x1:continue
            d=np.maximum(d,-np.maximum(np.hypot(x-a,y-R)-R-.07,w-.36-az))
        return d
    sh=lambda P,N,o,e:np.clip(255*(.36+.64*o**.7),0,255)[:,None]*np.ones(3)
    shell=[bake(f,(x1-.05,.3,-w-.06),(F0+.06,H+.06,w+.06),.05,1500 if not cab else 900,sh,1.)];G=[];cast,patch,solid,bx,wheels=tools(f,G,.95,.05);gl=(20,27,33);dk=(17,18,20);wht=(232,234,232)
    def white(c,h,col=(226,226,224)):bx(c,h,col);shell.append(G.pop())
    xf=lambda y:F0-(.34 if cab else .06)*max(0,y-1.05)
    if cab:
        for s in(1,-1):
            patch([(x1+.18,1.08),(F0-.16,1.08),(F0-.42,1.78),(x1+.18,1.78)],'z',gl,4,4,.006,s)
            for a,b in(((x1+.12,.5),(x1+.12,1.05)),((F0-.62,.86),(F0-.62,1.05))):patch([(a[0]-.007,a[1]),(a[0]+.007,a[1]),(b[0]+.007,b[1]),(b[0]-.007,b[1])],'z',dk,1,4,.005,s)
            patch([(x1+.22,.93),(x1+.38,.93),(x1+.38,.965),(x1+.22,.965)],'z',dk,2,1,.012,s);bx((F0-.12,1.42,s*(w+.14)),(.04,.14,.08),dk);bx((F0-.2,1.3,s*(w+.04)),(.015,.015,.08),dk)
            patch([(.44*w*s,.7),(.86*w*s,.7),(.86*w*s,.86),(.44*w*s,.86)],'x',wht,4,2,.008,1);patch([(.88*w*s,.7),(.96*w*s,.7),(.96*w*s,.86),(.88*w*s,.86)],'x',(214,120,30),2,2,.008,1)
            # 적재함: 옆판, 걸쇠
            white((-.8,.99,s*(w-.02)),(1.69,.19,.02));[white((-.8+i*.84,.99,s*(w+.005)),(.02,.19,.012),(196,196,194)) for i in(-2,-1,0,1,2)];bx((-F0+.02,.62,s*.66),(.03,.07,.14),(158,18,16));bx((-.8,.55,s*.36),(1.7,.05,.04),dk);bx((.1,.5,s*(w-.08)),(.32,.12,.03),(60,62,64))
        patch([(-w*.82,1.12),(w*.82,1.12),(w*.74,1.76),(-w*.74,1.76)],'x',gl,8,4,.007,1);patch([(-w*.38,.72),(w*.38,.72),(w*.38,.84),(-w*.38,.84)],'x',dk,5,1,.007,1);patch([(-.26,.44),(.26,.44),(.26,.55),(-.26,.55)],'x',(236,236,230),2,1,.01,1);patch([(-w*.9,.38),(w*.9,.38),(w*.9,.58),(-w*.9,.58)],'x',(60,62,64),6,1,.005,1)
        for z in(-.4,.35):bx((xf(1.16)+.03,1.17,z),(.015,.01,.26),dk)
        bx((-.8,.72,0),(1.7,.05,w-.02),(70,72,75));white((-F0+.03,.99,0),(.02,.19,w-.04));bx((x1-.03,1.25,0),(.02,.5,w-.03),(150,153,156))
        for i in range(5):bx((x1-.06,1.25,-.6+i*.3),(.015,.5,.012),(110,113,116))
        for x,z,h,c in((.35,.36,.34,(176,138,92)),(.3,-.36,.26,(190,150,102)),(-.45,.2,.3,(166,128,84)),(-1.35,-.25,.22,(184,146,98)),(-1.4,.42,.16,(170,134,90))):bx((x,.78+h,z),(.33,h,.3),c);bx((x,.78+h*2+.002,z),(.33,.002,.03),(206,190,150))
    else:
        dk2=2 if name=='decker' else 1;n=6 if name=='minibus' else 8
        for lv in range(dk2):
            y0=1.28 if lv==0 else 2.86;y1=y0+(1.0 if dk2>1 else 1.12 if name=='bus' else .92);y1=min(y1,H-.4)
            for s in(1,-1):
                a0=-F0+.35;a1=F0-(.5 if lv else 1.55);wd=(a1-a0)/n
                for i in range(n):patch([(a0+i*wd+.05,y0),(a0+(i+1)*wd-.05,y0),(a0+(i+1)*wd-.05,y1),(a0+i*wd+.05,y1)],'z',gl,1,3,.008,s);patch([(a0+i*wd+.09,y1-.3),(a0+(i+1)*wd-.09,y1-.3),(a0+(i+1)*wd-.09,y1-.275),(a0+i*wd+.09,y1-.275)],'z',(70,76,80),1,1,.014,s)
                if not lv:
                    if s>0: # 승강문
                        for q in(F0-1.42,F0-.88):patch([(q,.5),(q+.48,.5),(q+.48,y1+.1),(q,y1+.1)],'z',dk,1,4,.01,s);patch([(q+.06,.62),(q+.42,.62),(q+.42,y1),(q+.06,y1)],'z',(34,44,52),1,4,.016,s)
                    else:patch([(F0-1.42,y0-.06),(F0-.42,y0-.06),(F0-.42,y1),(F0-1.42,y1)],'z',gl,3,3,.008,s)
            patch([(-w*.86,y0-.12 if lv==0 else y0),(w*.86,y0-.12 if lv==0 else y0),(w*.84,y1),(-w*.84,y1)],'x',gl,8,4,.01,1);patch([(-w*.7,y0+.15),(w*.7,y0+.15),(w*.7,y1-.05),(-w*.7,y1-.05)],'x',gl,5,2,.008,-1)
        for s in(1,-1):
            for a,b,c in((.52,.62,(236,236,232)),(.62,.655,(60,62,64))):patch([(-F0+.3,a+.28),(F0-1.5,a+.28),(F0-1.5,b+.28),(-F0+.3,b+.28)],'z',c,14,1,.006,s)
            patch([(-F0+.3,.42),(F0-.4,.42),(F0-.4,.5),(-F0+.3,.5)],'z',(48,50,52),16,1,.006,s)
            patch([(.6*w*s,.62),(.9*w*s,.62),(.9*w*s,.84),(.6*w*s,.84)],'x',wht,4,2,.01,1);patch([(.64*w*s,.68),(.74*w*s,.68),(.74*w*s,.79),(.64*w*s,.79)],'x',(120,126,132),2,1,.016,1);patch([(.76*w*s,.8),(.9*w*s,.8),(.9*w*s,1.25),(.76*w*s,1.25)],'x',(158,18,16),2,3,.01,-1);patch([(.76*w*s,1.28),(.9*w*s,1.28),(.9*w*s,1.4),(.76*w*s,1.4)],'x',(214,120,30),2,1,.01,-1)
            bx((F0+.16,2.1,s*(w+.12)),(.05,.22,.09),dk);bx((F0+.06,2.34,s*(w+.03)),(.12,.02,.1),dk)
        ys=H-.33 if name!='decker' else 2.5
        patch([(-w*.72,ys),(w*.72,ys),(w*.72,ys+.22),(-w*.72,ys+.22)],'x',(22,22,22),6,1,.012,1)
        for i in range(9):
            if i in(2,):continue
            u=-w*.62+i*w*.145;patch([(u,ys+.05),(u+w*(.07+.03*(i%3)/2),ys+.05),(u+w*(.07+.03*(i%3)/2),ys+.17),(u,ys+.17)],'x',(255,166,50),1,1,.018,1)
        patch([(-.3,.5),(.3,.5),(.3,.62),(-.3,.62)],'x',(236,236,230),2,1,.014,1);patch([(-.3,.55),(.3,.55),(.3,.67),(-.3,.67)],'x',(236,236,230),2,1,.012,-1);patch([(-w*.45,.7),(w*.45,.7),(w*.45,.84),(-w*.45,.84)],'x',(30,31,33),5,1,.008,1)
        for i in range(5):patch([(-w*.6,.85+i*.07),(w*.6,.85+i*.07),(w*.6,.88+i*.07),(-w*.6,.88+i*.07)],'x',(40,42,44),4,1,.008,-1)
        for z in(-.55,.5):bx((F0-.0,1.2,z),(.02,.012,.42),dk)
        for x,l in((-1.6,1.1),(1.7,.5)):white((x*L/10.6,H+.06,0),(l,.1,w*.62));
        bx((0,.4,0),(L*.45,.08,w*.9),(20,20,21))
    if cab:bx((.0,.42,0),(L*.44,.06,.4),(24,24,25))
    wheels(wx,w-(.0 if cab else .02),R);return name,shell,G
shell_extra=[]
def one(n):shell_extra.clear();return car(n,**KIND[n]) if n in KIND else bigcar(n,**BIG[n])
ALL=[*KIND,*BIG]
if __name__=='__main__':
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));out=[]
    with Pool(3) as P:R=dict((n,(a,b)) for n,a,b in P.map(one,ALL,1))
    # 종류마다 8 m 격자의 두 칸(칠, 고정색)에 놓는다
    for i,n in enumerate(ALL):
        for j,ps in enumerate(R[n]):
            o=np.array([(i%3)*16.,(i//3)*8.,j*8.]);
            for a in ps:out.append([np.asarray(a[0])+o,a[1],np.asarray(a[2]),a[3]])
            print(n,j,sum(len(a[2]) for a in ps))
    save('cars',out)
