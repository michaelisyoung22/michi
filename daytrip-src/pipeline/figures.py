# 조각상: 얼굴과 옷주름을 거리장으로 새긴다. 사용: python3 pipeline/figures.py <이름,…|all>
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *
from scipy.spatial import cKDTree
A=np.abs
def mir(p):q=p.copy();q[:,0]=A(q[:,0]);return q
# 머리. 단위: 얼굴 너비 약 1, 턱 끝 y=-.66, 이마선 y=.32, 앞이 +z
def head(p,hair='curl',eye=.42,smile=1,ear=1.,brow=1.,beard=None,full=1.,lid=1.,crease=True):
    q=mir(p);x,y,z=q.T
    d=su(ell(p,(0,.14,-.06),(.5,.56,.56)),ell(p,(0,-.17,.03),(.43*full,.47,.45)),.18)
    d=su(d,ell(p,(0,-.52,.24),(.17,.13,.15)),.2)
    d=su(d,ell(q,(.24,-.2,.27),(.19,.2,.17)),.16)
    d=su(d,ell(p,(0,-.06,.36),(.13,.3,.14)),.12)
    d=su(d,ell(p,(0,.24,.26),(.36,.2,.22)),.15)
    # 눈구멍과 눈
    d=ss(d,ell(q,(.2,.045,.555),(.16,.078,.11)),.09)
    d=su(d,ell(q,(.2,.012,.372),(.142,.082,.112)),.018)
    fr=z>.12
    ex=(x-.2)/.148;m=np.clip(1-ex*ex,0,1);top=.012+(.055*eye)*m-.012*ex;bot=.012-(.05+.02*eye)*m**.8-.012*ex
    # 위 눈꺼풀이 앞으로 나오고 눈동자는 그 안쪽
    inside=st(np.minimum(top-y,y-bot),-.002,.014)*st(1-A(ex),0,.12)
    d=np.where(fr,d+.019*inside*lid,d)
    up=np.exp(-((y-top-.011)/.011)**2)*st(1-A(ex),-.12,.25);lo=np.exp(-((y-bot+.012)/.013)**2)*st(1-A(ex),-.05,.3)
    d=np.where(fr,d-.013*up-.007*lo,d)
    if crease:d=np.where(fr,d+.009*np.exp(-((y-top-.043-.01*m)/.007)**2)*st(1-A(ex),.0,.3),d)
    # 눈썹: 콧대에서 시작해 활처럼 휜다
    t=np.clip((x-.05)/.36,0,1);by=.165+.062*np.sin(np.clip(t*1.1,0,1)*np.pi*.72)-.085*t**3
    d=np.where(fr,d-.015*brow*np.exp(-((y-by)/.022)**2)*st(x,.03,.08)*(1-st(x,.36,.45)),d)
    # 코
    n=path(p,[(0,.13,.475),(0,.0,.535),(0,-.115,.61)],[.036,.041,.052]);n=su(n,ell(p,(0,-.138,.605),(.062,.048,.062)),.05);n=su(n,ell(q,(.066,-.152,.545),(.041,.036,.055)),.035)
    n=ss(n,ell(q,(.034,-.186,.572),(.019,.018,.032)),.012);d=su(d,n,.055)
    d=np.where(fr,d+.012*np.exp(-(x/.016)**2)*st(y,-.262,-.24)*(1-st(y,-.215,-.195)),d)
    # 입
    w=.15;u=x/w;ml=-.325+.022*smile*u*u-.007*np.cos(u*3.1);env=np.sqrt(np.clip(1-u*u,0,1))
    d=su(d,ell(p,(0,-.335,.425),(.18,.1,.12)),.09)
    ut=.046*env*(1-.2*np.exp(-(x/.03)**2));lt=.058*env;g=y-ml
    pu=np.sin(np.clip(g/np.maximum(ut,1e-3),0,.999)*np.pi)**.7;pl=np.sin(np.clip(-g/np.maximum(lt,1e-3),0,.999)*np.pi)**.7
    d=np.where(fr&(x<w),d-(.024*pu+.028*pl)*env**.7,d)
    d=np.where(fr,d+.012*np.exp(-(g/.011)**2)*st(1.15-u,0,.3),d)
    d=np.where(fr,d+.012*np.exp(-(((x-w*1.08)/.026)**2+(g/.026)**2)),d)
    d=np.where(fr,d+.014*np.exp(-((y+.43)/.032)**2-(x/.12)**2),d)
    # 귀: 긴 귓불
    if ear:
        e=rot(q,(.5,-.02,-.04),'y',-22);L=.17+.13*ear;o=ell(e,(.51,.05-.12*ear,-.04),(.05,L,.115));o=ss(o,ell(e,(.56,.09-.08*ear,-.03),(.045,L*.62,.07)),.03)
        o=su(o,ell(e,(.53,.0-.05*ear,.0),(.03,.055,.03)),.02);o=su(o,ell(e,(.515,.05-.12*ear-L*.72,-.02),(.045,.09*ear+.02,.06)),.04);d=su(d,o,.03)
    return d
def curls(p,c,r,n,b,keep,seed=0):
    # 나발: 소라 모양 머리카락을 고르게 심는다
    i=np.arange(n)+.5;f=np.arccos(1-2*i/n);t=np.pi*(1+5**.5)*i;Q=np.stack([np.cos(t)*np.sin(f),np.cos(f),np.sin(t)*np.sin(f)],1)*np.array(r)+np.array(c);Q=Q[keep(Q)];K=cKDTree(Q)
    e,j=K.query(p,distance_upper_bound=b*3);j=np.minimum(j,len(Q)-1);w=p-Q[j].astype(F);N=(Q[j]-np.array(c))/np.array(r)**2;N=(N/np.linalg.norm(N,axis=1)[:,None]).astype(F)
    h=(w*N).sum(1);tt=np.cross(N,V(0,1,.01));tt/=np.maximum(ln(tt),1e-6)[:,None];bb=np.cross(N,tt);an=np.arctan2((w*bb).sum(1),(w*tt).sum(1));rr=np.minimum(e,1e3)
    s=ln(w*V(1,1,1)+N*(h*.0)[:,None])-b*(1-.13*np.cos(an+rr/b*9));return np.where(e<b*3,s,b*2).astype(F)
def buddha_head(p,**k):
    d=head(p,**k);x,y,z=p.T
    line=lambda x,y,z:y-np.where(z>-.02,.33-.26*(x/.5)**2*np.where(z>.2,.75,1.15),-.42+.55*np.clip((z+.02)/-.2,0,1)*-1+.45*np.clip(1+z/.12,0,1))
    cap_=ell(p,(0,.17,-.07),(.535,.58,.585));cap_=su(cap_,ell(p,(0,.67,-.14),(.31,.25,.31)),.08);edge=line(x,y,z);cap_=si(cap_,-edge,.03);d=su(d,cap_,.012)
    c1=curls(p,(0,.17,-.07),(.54,.585,.59),620,.043,lambda Q:(line(*Q.T)>.015)&(ell(Q.astype(F),(0,.67,-.14),(.31,.25,.31))>.01))
    c2=curls(p,(0,.67,-.14),(.315,.255,.315),190,.041,lambda Q:ell(Q.astype(F),(0,.17,-.07),(.54,.585,.59))>.0)
    d=np.minimum(d,np.minimum(c1,c2));d=np.minimum(d,sph(p,(0,.215,.515),.024));return np.minimum(d,ell(p,(0,.52,.39),(.05,.04,.04)))
def hand(p,o,ax,up,n,L=.36,s=1,curl=None,spread=.05,thumb=None):
    # o 손목, ax 손가락 방향, up 손등 방향, n 가로 방향
    ax,up,n=[np.array(v,float)/np.linalg.norm(v) for v in(ax,up,n)];o=np.array(o,float);T=lambda a,b,c:tuple(o+ax*a*s+n*b*s+up*c*s)
    d=path(p,[T(-.05,0,0),T(.16,0,0)],[.075*s,.1*s]);
    for b in(-.075,-.025,.025,.075):d=su(d,path(p,[T(.02,b*.7,0),T(.26,b*1.05,.01)],[.05*s,.047*s]),.03*s)
    for i,b in enumerate((-.082,-.028,.027,.08)):
        l=L*[.84,1,.95,.76][i];c=(curl or [.12]*4)[i];a0=T(.25,b*1.05,.01);a1=T(.25+l*.42,b*(1.05+spread),.012-c*.10);a2=T(.25+l*(.74-c*.2),b*(1.05+spread),-c*.30);a3=T(.25+l*(1-c*.75),b*(1.05+spread),-c*.55)
        d=su(d,path(p,[a0,a1,a2,a3],[.04*s,.037*s,.034*s,.026*s]),.012*s)
    th=thumb or [(.05,-.1,-.02),(.18,-.17,-.03),(.29,-.18,-.02)];return su(d,path(p,[T(*q) for q in th],[.05*s,.045*s,.03*s]),.035*s)
def seated(p,chest=True,folds=1.,arm='both'):
    q=mir(p);x,y,z=q.T;sx=p[:,0]
    b=su(ell(p,(0,1.0,-.14),(.86,1.02,.62)),ell(p,(0,1.93,-.1),(.96,.74,.56)),.4);b=su(b,cap(q,(.2,2.58,-.14),(.93,2.36,-.13),.25,.33),.3);b=su(b,cap(p,(0,2.5,-.1),(0,3.05,.02),.33,.27),.22)
    c=b.copy();c=su(c,ell(q,(.36,2.0,.3),(.33,.27,.2)),.2)
    legs=su(path(q,[(.35,.42,-.1),(1.1,.4,.25),(1.5,.36,.6)],[.44,.42,.34]),path(q,[(1.5,.34,.58),(.7,.36,1.02),(-.1,.36,1.12)],[.34,.31,.27]),.16)
    a=np.full(len(p),9,F)
    if arm in('both','left'):
        m=path(q,[(.98,2.3,-.12),(1.25,1.5,-.12),(1.2,1.15,.1)],[.34,.33,.3]);m=su(m,path(q,[(1.2,1.12,.12),(.85,.98,.62),(.5,.9,.9)],[.31,.27,.2]),.12);m=su(m,path(q,[(1.12,.95,.3),(.8,.78,.75)],[.27,.2]),.15);a=m if arm=='both' else np.where(sx<0,m,9)
    return b,c,legs,a
def robe_folds(p,legs,arms,body,s=1.):
    x,y,z=p.T;ax=A(x);w=noise(p,1.5,3)*.8+noise(p,3.6,5)*.3;am=.75+.45*noise(p,2.1,9)
    r=np.sqrt((x/.62)**2+((np.minimum(y,2.75)-2.75)/1.32)**2)
    u=saw(-r*27+w*1.6)*(1-st(r,2.6,3.3))*st(z,-.25,.1)
    v=saw((y*.8+ax*.5-z*.85)*25.+w*3.2,.72)
    k=saw(np.sqrt((x*.7)**2+(z-1.9)**2+(y*1.1)**2)*-27.+w*3.2,.74)
    g=saw((y*.55+x*.8)*17+w*3.,.7)
    f=np.where(z>-.2,u*.042,g*.04);m=np.minimum(arms,body);f=f+(v*.047-f)*st(body-arms,-.03,.05);f=f+(k*.05-f)*st(m-legs,-.03,.05)
    return s*f*am
def amida(p):
    # 가마쿠라 대불: 고개를 숙이고 두 손을 모아 앉은 아미타
    x,y,z=p.T;b,c,legs,arms=seated(p)
    r=np.sqrt((x/.6)**2+((np.minimum(y,2.78)-2.78)/1.28)**2);front=st(z,-.05,.12);bare=(1-st(r,.9,1.0))*front
    cloth=su(su(b-.055,arms-.05,.16),legs-.05,.14);cloth=cloth-robe_folds(p,legs,arms,b)-.05*np.exp(-((r-1.03)/.035)**2)*front*(b<.2)-.018*np.exp(-((r-1.13)/.02)**2)*front*(b<.2)
    d=np.where(bare>0,cloth*(1-bare)+np.maximum(c+.0,cloth)*bare,cloth);d=np.minimum(d,np.where(r<1.1,su(c,legs+.02,.05),9))
    # 목의 세 줄
    for h in(2.80,2.90,3.0):d=d+.016*np.exp(-((y-h-.06*z)/.014)**2)*(np.hypot(x,z)<.5)*(y>2.7)
    # 옷 끝자락이 다리 앞으로 흘러내린다
    hem=ell(p,(0,.16,1.36),(.5,.13,.2))-.02*pleat(x*16+noise(p,3)*1.2)*st(y,.02,.1);d=su(d,hem,.08)
    d=np.maximum(d,-y);return d
def dhyana(p):
    # 아미타 정인: 손가락을 겹쳐 놓고 엄지와 검지로 두 고리를 만든다
    q=mir(p);x,y,z=p.T;h=su(ell(q,(.27,.80,1.02),(.24,.085,.15)),path(q,[(.62,.93,.78),(.38,.85,.98)],[.15,.12]),.1)
    for i in range(3):h=su(h,path(q,[(.40,.83,1.09+.035*i),(.24,.835-.062*i,1.225+.012*i),(.012,.83-.066*i,1.24+.012*i)],[.05,.046,.04]),.014)
    h=su(h,path(q,[(.27,.86,1.15),(.17,.95,1.2),(.135,1.06,1.18),(.085,1.115,1.16)],[.05,.045,.04,.034]),.012)
    h=su(h,path(q,[(.42,.88,1.0),(.31,.98,1.08),(.19,1.08,1.13),(.10,1.125,1.15)],[.07,.056,.045,.036]),.016)
    return h
def headat(h,c,s=1,tilt=0,neck=(.27,.32),nl=.55):
    # 목까지 붙인 머리를 자리에 놓는다. 목은 몸통 속으로 파고든다
    def f(p):
        q=rot(p,c,'x',tilt);q=(q-V(*c))/s;d=h(q);k=cap(q,(0,-.35,-.02),(0,-.45-nl,-.1),neck[0],neck[1])
        for i in range(3):k=k+.012*np.exp(-((q[:,1]+.70+.11*i-.10*q[:,2])/.012)**2)
        return su(d,k,.1)*s
    return f
def bronze(base,rust,dark=.35,s=1.,k=.55,hi=1.25):
    # 녹이 흘러내린 청동: 접힌 곳은 어둡고 튀어나온 곳은 밝다
    def f(P,N,o,e):
        n=noise(P*V(1,.35,1),1.3/s,1)*.5+noise(P*V(1,.25,1),4./s,2)*.3+noise(P,14./s,3)*.2;r=np.clip(.5+n*1.1+N[:,1]*.25,0,1)[:,None]*k
        c=np.array(base)*(1-r)+np.array(rust)*r;return c*((dark+(1-dark)*o**.8)*(1+(hi-1)*e)*(1+noise(P,9./s,7)*.05))[:,None]
    return f
def stone(base,dark=.4,s=1.,var=.1):
    return lambda P,N,o,e:np.array(base)*((dark+(1-dark)*o**.8)*(1+.12*e)*(1+noise(P*V(1,.4,1),2./s,1)*var+noise(P,17./s,3)*var*.6))[:,None]
def bake(f,lo,hi,h,k,col,s=1.):
    P,T=mesh(f,lo,hi,h);P,T=thin(P,T,k);N=grad(f,P,h*1.3);o,e=shade(f,P,N,s);return [P,N,T,col(P,N,o,e)]
def put(parts,s,o=(0,0,0)):
    for a in parts:a[0]=a[0]*s+np.array(o)
    return parts
M={}
def fig(f):M[f.__name__]=f;return f
@fig
def kamakura():
    c=bronze((74,92,80),(122,152,134));H=headat(lambda p:buddha_head(p,eye=.3,smile=.6,ear=1.15,full=1.03),(0,3.72,.12),1.02,13)
    return put([bake(amida,(-2.2,-.03,-1.1),(2.2,3.25,1.75),.016,34000,c),bake(H,(-.85,2.6,-1.),(.85,4.95,1.),.0105,36000,c,.6),bake(dhyana,(-.9,.55,.5),(.9,1.25,1.45),.01,6000,c,.5)],2.42)

def drum(p,prof,fold=None):
    # 높이마다 타원 단면을 갖는 몸통. prof=[(y,rx,rz,cx,cz)]
    P_=np.array(prof,float).T;x,y,z=p.T;g=[np.interp(y,P_[0],P_[i]).astype(F) for i in range(1,5)]
    d=(np.hypot((x-g[2])/g[0],(z-g[3])/g[1])-1)*np.minimum(g[0],g[1])*.9;k=.12*float(P_[1].max());return si(si(d,P_[0][0]-y,k*.4),y-P_[0][-1],k)
def ang(p,cx=0,cz=0):return np.arctan2(p[:,0]-cx,p[:,2]-cz)
def tint(base,reg,dark=.42,s=1.,var=.05):
    # reg: [(조건 함수, 색)]
    def f(P,N,o,e):
        c=np.tile(np.array(base,float),(len(P),1))
        for g,k in reg:c[g(P)]=k
        return c*((dark+(1-dark)*o**.8)*(1+.1*e)*(1+noise(P,7./s,3)*var))[:,None]
    return f
def scalp(p,line,r=(.53,.57,.57),c=(0,.16,-.07),strand=None,k=.05):
    # 이마선 위를 덮는 머리카락
    d=ell(p,c,r)
    if strand is not None:d=d-strand
    return si(d,-line,k)
def hairline(p,top=.36,side=-.3):
    x,y,z=p.T;return y-np.where(z>.05,top-.55*np.clip(A(x)-.28,0,1)**1.3*2,top+side*st(.05-z,0,.3)-.35*st(.05-z,.0,.35))

# 가부좌한 큰 불상 둘: 손 모양만 다르다
def sakya(kind):
    def f(p):
        x,y,z=p.T;b,c,legs,arms=seated(p,arm='left')
        if kind=='tiantan':a=su(path(p,[(.98,2.3,-.12),(1.28,1.5,-.05),(1.18,1.3,.12)],[.34,.33,.31]),path(p,[(1.18,1.3,.14),(1.02,1.85,.78)],[.31,.2]),.14)
        else:a=su(path(p,[(.98,2.3,-.12),(1.3,1.5,.0),(1.3,1.25,.15)],[.34,.32,.28]),path(p,[(1.3,1.25,.15),(1.12,.98,.72)],[.28,.19]),.14)
        arms=np.minimum(arms,a);r=np.sqrt((x/.6)**2+((np.minimum(y,2.78)-2.78)/1.28)**2);front=st(z,-.05,.12);bare=(1-st(r,.9,1.0))*front
        cl=su(su(b-.055,arms-.05,.16),legs-.05,.14)-robe_folds(p,legs,arms,b)-.05*np.exp(-((r-1.03)/.035)**2)*front*(b<.2)
        d=cl*(1-bare)+np.maximum(c,cl)*bare;d=np.minimum(d,np.where(r<1.1,su(c,legs+.02,.05),9))
        d=su(d,ell(p,(0,.16,1.36),(.62,.13,.2))-.02*pleat(x*16+noise(p,3)*1.2)*st(y,.02,.1),.08)
        # 발바닥이 허벅지 위로 드러난다
        ft=su(ell(rot(p,(.55,.72,.72),'y',35),(.55,.70,.72),(.34,.1,.15)),ell(p,(.3,.72,.86),(.12,.08,.1)),.05);d=np.minimum(d,ft)
        return np.maximum(d,-y)
    def g(p):
        if kind=='tiantan':h=hand(p,(1.02,1.86,.8),(-.05,1,.12),(.0,-.1,-1),(1,0,0),s=1.25,curl=[.05,.03,.05,.09],thumb=[(.05,-.09,-.02),(.17,-.17,-.02),(.3,-.2,-.03)]);l=hand(p,(-.92,.86,1.0),(.25,-.12,1),(0,-1,-.1),(1,0,-.2),s=1.2,curl=[.1,.12,.14,.2])
        else:h=hand(p,(1.12,.96,.74),(-.06,-.45,1),(0,1,.35),(1,0,0),s=1.2,curl=[.12,.1,.12,.14]);l=hand(p,(-.62,.84,.95),(1,-.05,.12),(0,-1,0),(0,.1,-1),s=1.2,curl=[.08,.1,.12,.15])
        return np.minimum(h,l)
    return f,g
def lotus(p,R,y0,n,H,up=True,k=.42):
    # 연꽃 대좌: 꽃잎이 한 겹 돌아간다
    o=None;r=np.hypot(p[:,0],p[:,2]);a=np.arctan2(p[:,2],p[:,0]);t=2*np.pi/n
    for sft,rr,hh in((0,1.,1.),(.5,.93,1.14)):
        b=(a/t+sft+.5)%1-.5;u=b*t*r;v=(p[:,1]-y0)/(H*hh);w=v if up else -v;ww=R*t*.5*np.sqrt(np.clip(1-((w-.38)/.64)**2,.0,1));bow=R*rr*(1+.13*np.sin(np.clip(w,0,1)*np.pi*.8))
        d=np.maximum(np.maximum(A(r-bow)-R*.022*(1.6-np.clip(w,0,1)),(A(u)-ww)*.7),np.maximum(-w,w-1)*H*.7)-R*.012;d=d-.02*R*np.exp(-(u/(R*t*.06))**2)*(ww>0)*.35*st(bow+R*.1-r,-1,0);o=d if o is None else np.minimum(o,d)
    core=np.maximum(r-R*.93,A(p[:,1]-y0-(H*.5 if up else -H*.5))-H*.5);return np.minimum(o,core)
@fig
def tiantan():
    c=bronze((118,104,70),(96,104,82),k=.45);f,g=sakya('tiantan');H=headat(lambda p:buddha_head(p,eye=.34,smile=.6,ear=1.25,full=1.08),(0,3.74,.02),1.04,5)
    L=lambda p:np.minimum(lotus(p,2.15,-.75,16,.8),lotus(p,2.2,-.72,16,.55,False))
    return put([bake(f,(-2.2,-.03,-1.1),(2.2,3.25,1.75),.0165,32000,c),bake(H,(-.9,2.6,-1.),(.9,5.05,1.),.011,32000,c,.6),bake(g,(-1.5,.5,.4),(1.6,2.8,1.9),.012,7000,c,.5),bake(L,(-2.7,-1.4,-2.7),(2.7,.25,2.7),.028,16000,c)],5.05,(0,7.0,0))
@fig
def sinheung():
    c=bronze((86,80,58),(92,108,88),k=.4);f,g=sakya('touch');H=headat(lambda p:buddha_head(p,eye=.3,smile=.55,ear=1.2,full=1.08),(0,3.74,.05),1.04,6)
    L=lambda p:np.minimum(lotus(p,2.0,-.72,16,.76),lotus(p,2.05,-.70,16,.6,False))
    return put([bake(f,(-2.2,-.03,-1.1),(2.2,3.25,1.75),.0165,32000,c),bake(H,(-.9,2.6,-1.),(.9,5.05,1.),.011,32000,c,.6),bake(g,(-1.5,.4,.4),(1.6,1.8,2.0),.012,7000,c,.5),bake(L,(-2.6,-1.4,-2.6),(2.6,.25,2.6),.027,16000,c)],2.95,(0,3.85,0))

@fig
def christ():
    c=stone((206,202,188),.45,2.,.06)
    def body(p):
        x,y,z=p.T;q=mir(p);a=ang(p);w=noise(p*V(1,.25,1),.45,2)
        t=drum(p,[(-.3,3.3,2.7,0,0),(6,2.75,2.25,0,0),(14,2.55,1.95,0,0),(19,2.75,1.95,0,0),(23,3.0,1.85,0,0),(24.6,2.4,1.5,0,0),(25.6,1.2,1.0,0,0)])
        am=.42*(1-st(y,13,23))+.13;t=t-am*(saw(a*9+w*3.2+y*.05,.62)-.4)
        # 가슴에서 허리로 비껴 내리는 겉옷
        dg=x*.75+y;t=t-.34*st(z,-.6,.6)*np.exp(-((dg-19.5)/1.5)**2)*saw(dg*3.4+w*2)-.2*st(z,-.6,.6)*np.exp(-((dg-15.5)/2.2)**2)*saw(dg*2.4+w*2)
        k=y-(23.9-.0*x);sl=q.copy();drop=.34*st(q[:,0],3,10.6);sl[:,1]=np.where(k<0,(q[:,1]-23.9)/(1.05+1.3*drop)+23.9,q[:,1])
        s=cap(sl,(1.6,23.9,0),(10.6,23.9,.1),1.62,1.18)*.8;s=np.maximum(s,q[:,0]-10.8);s=s-.24*(saw((q[:,0]*.55+(q[:,1]-24)*.75)*3.4+w*4,.7)-.3)*st(q[:,0],2.6,4.5);s=ss(s,cap(q,(9.6,23.85,.1),(12,23.85,.1),.86),.15)
        t=su(t,s,.9);t=su(t,ell(p,(0,.0,1.4),(2.6,.5,1.7)),.4);return np.maximum(t,-y)
    def hd(p):
        b=lambda q:face(q)
        def face(q):
            x,y,z=q.T;d=head(q,eye=.75,ear=.0,smile=-.2,full=.88)
            br=ell(q,(0,-.52,.27),(.27,.34,.25));br=ss(br,ell(q,(0,-.33,.58),(.13,.05,.12)),.04);br=br-.018*saw(A(x)*38+noise(q,7)*3)*st(-y,.3,.45);d=su(d,br,.05)
            h=ell(q,(0,.1,-.16),(.59,.66,.62));h=su(h,ell(q,(0,-.65,-.36),(.52,.62,.36)),.3);h=si(h,-(np.where(z>.0,y-(.40-.9*np.clip(A(x)-.05,0,1)**1.1),9)*.8+0*x-.0)*-1 if 0 else np.maximum(-(A(x)*1.0+y*.62-.26),-9)*st(z,-.05,.2)-9*(1-st(z,-.05,.2)),.06)
            h=h-.03*saw(ang(q,0,-.1)*13+y*3+noise(q,4)*3);return np.minimum(su(d,h,.03),d)
        return headat(face,(0,28.1,.25),2.55,9,(.27,.34),.75)(p)
    def hands(p):
        q=mir(p);return su(hand(q,(11.0,23.85,.1),(1,.0,.02),(0,0,-1),(0,1,0),s=4.6,curl=[.06,.03,.05,.08],spread=.02),cap(q,(9.4,23.85,.1),(11.4,23.85,.1),.62,.5),.3)
    return [bake(body,(-11.3,-.2,-3.6),(11.3,26.2,3.9),.105,42000,c,5),bake(hd,(-1.9,24.4,-2.1),(1.9,30.4,2.3),.028,30000,c,1.6),bake(hands,(-14.6,22.,-1.6),(-9.2,25.6,1.6),.045,5000,c,2),bake(hands,(9.2,22.,-1.6),(14.6,25.6,1.6),.045,5000,c,2)]

@fig
def liberty():
    c=bronze((94,144,126),(128,178,160),.45,3.,.6)
    def body(p):
        x,y,z=p.T;a=ang(p);w=noise(p*V(1,.22,1),.35,4)
        t=drum(p,[(-.4,5.2,4.6,0,0),(5,4.6,4.0,0,0),(14,4.2,3.5,0,0),(20,3.9,3.1,0,0),(26,3.9,2.9,0,0),(30,3.8,2.7,0,0),(32.6,2.4,2.0,0,0),(34,1.4,1.3,0,.1)])
        t=t-(.62*(1-st(y,14,24))+.14)*(saw(a*10+w*3.6,.6)-.4)
        # 왼어깨에서 오른허리로 두른 스톨라와 앞단
        dg=y+x*.9;m=st(z,-1.5,.8);t=t-.55*m*st(dg,14,16)*(1-st(dg,27,30))*(.35+.65*saw(dg*1.75+w*3,.72));e=y-(12.5+.34*x+.8*np.sin(a*3));t=t-.42*st(e,-.1,.5)*(1-st(y,19,24))
        l=cap(p,(3.0,30.2,0),(4.6,24.6,.8),1.75,1.55);l=su(l,cap(p,(4.6,24.6,.8),(3.6,22.7,4.0),1.5,1.05),.8);l=l-.3*(saw((y*.8+z*.7+x*.3)*2.1+w*3)-.3);t=su(t,l,.7)
        r=cap(p,(-2.8,30.6,0),(-4.3,34.2,.2),1.75,1.45);r=r-.3*(saw((y*.9-x*.4)*2.2+w*3)-.3);t=su(t,r,.8);t=su(t,ell(p,(-1.4,.1,4.4),(1.3,.6,1.5)),.3);return np.maximum(t,-y)
    def arm(p):
        d=cap(p,(-4.1,33.2,.2),(-5.2,38.0,.4),1.05,.72);d=su(d,hand(p,(-5.2,38.,.4),(-.05,1,.1),(0,.1,-1),(1,0,0),s=3.0,curl=[.8,.8,.8,.8],thumb=[(.06,-.1,-.04),(.2,-.12,-.1),(.3,-.03,-.13)]),.2)
        x,y,z=p.T;r=np.hypot(x+5.25,z-.9);h=np.maximum(r-(.34+.10*np.clip(y-38,0,3)),A(y-39.4)-2.2);b=np.maximum(A(r-1.45)-.16,A(y-42.0)-.75);b=np.minimum(b,np.maximum(r-1.75,A(y-41.3)-.16));b=np.minimum(b,np.maximum(r-1.65,A(y-42.75)-.1));return np.minimum(su(d,h,.1),b)
    def flame(p):
        x,y,z=p.T;q=p.copy();t=np.clip((y-42.3)/3.4,0,.999);q[:,0]=x+5.25-.45*np.sin(t*4);q[:,2]=z-.9;a=np.arctan2(q[:,2],q[:,0]);r=np.hypot(q[:,0],q[:,2]);return np.maximum((r-(1.15*np.sin(np.clip(t,0,1)**.62*np.pi)**.85+.03)-.13*np.sin(a*5+t*7))*.6,A(y-44)-1.72)
    def tab(p):q=rot(p,(3.4,25.6,3.6),'x',-14);q=rot(q,(3.4,25.6,3.6),'y',12);d=box(q,(3.4,25.6,3.6),(1.95,3.5,.32),.1);d=np.minimum(d,box(q,(3.4,25.6,3.9),(1.6,3.1,.12),.05));return su(d,hand(p,(3.7,22.6,4.1),(-.25,.1,1) if 0 else (-.9,.35,.25),(0,-.2,1),(.2,1,0),s=3,curl=[.4,.4,.4,.4]),.05)
    def hd(p):
        def face(q):
            x,y,z=q.T;d=head(q,eye=.85,ear=.25,smile=-.45,full=.98,brow=.8);h=ell(q,(0,.12,-.14),(.6,.62,.64));h=su(h,ell(q,(0,-.12,-.62),(.24,.26,.22)),.12);L=np.where(z>.0,y-(.36-.62*np.clip(A(x)-.1,0,1)),9);h=si(h,-L*.8,.05)-.03*(saw(A(x)*24+y*9+noise(q,3)*4)-.3)
            d=np.minimum(d,h);q2=rot(q,(0,.42,0),'x',-14);r=np.hypot(q2[:,0]/.68,(q2[:,2]+.05)/.70);cr=np.maximum(A(r-1)*.66-.035,A(q2[:,1]-(.47+.10*np.clip(q2[:,2],0,1)))-.12);cr=np.minimum(cr,np.maximum(A(r-1)*.66-.055,A(q2[:,1]-.37)-.028));return np.minimum(d,cr)
        return headat(face,(0,36.7,.4),2.75,2,(.3,.4),.8)(p)
    def rays(p):
        d=np.full(len(p),9,F)
        for i in range(7):
            t=np.radians(-78+26*i);u=V(np.sin(t),np.cos(t)*.92,.18);o=V(0,37.9,.7);d=np.minimum(d,cap(p,tuple(o+u*1.0),tuple(o+u*4.5),.27,.05))
        return d
    gold=tint((214,170,72),[],.6)
    return [bake(body,(-6.2,-.2,-5.8),(6.8,36.2,6.6),.11,44000,c,5),bake(hd,(-2.4,32.,-3.),(2.4,39.4,3.),.034,28000,c,1.8),bake(rays,(-5.,37.,-.5),(5.,43.,2.5),.05,1500,c,1),bake(arm,(-7.5,32,-2),(-3,43.2,3),.05,9000,c,1.6),bake(flame,(-7,42.2,-.9),(-3.4,46,2.7),.06,2500,gold,1),bake(tab,(.6,21.4,1.8),(6.2,30,6),.05,6000,c,1.6)]

def longbeard(q,L=.5,w=.2,must=True):
    x,y,z=q.T;d=path(q,[(0,-.5,.36),(0,-.62-L*.4,.40),(0,-.66-L,.34)],[w,w*.8,.03])*.9-.012*saw(x*55+noise(q,5)*3)
    if must:m=mir(q);d=np.minimum(d,path(m,[(.02,-.245,.55),(.13,-.29,.50),(.19,-.48,.44),(.18,-.62,.42)],[.026,.036,.03,.008]))
    return d
@fig
def sejong():
    c=bronze((150,112,58),(108,92,60),.38,1.5,.35)
    def body(p):
        x,y,z=p.T;q=mir(p);w=noise(p,1.1,3)*.8+noise(p,2.6,5)*.3
        b=drum(p,[(1.2,1.15,.95,0,-.15),(2.2,1.02,.8,0,-.2),(3.2,1.08,.72,0,-.2),(3.9,.95,.6,0,-.2),(4.25,.5,.42,0,-.15)]);b=su(b,cap(q,(.3,4.05,-.2),(.95,3.72,-.2),.3,.36),.3)
        sk=su(path(q,[(.42,1.35,-.1),(.72,1.38,1.15),(.72,.2,1.35)],[.55,.52,.5]),box(p,(0,.72,1.),(1.0,.62,.62),.3),.35)
        rr=pleat(x*7.5+w*1.6,.8);sk=sk-.055*rr*st(z,.9,1.5)-.04*saw(np.sqrt(x*x+(z+.4)**2)*14+w*3)*st(y,1.2,1.7)
        a=path(q,[(1.0,3.62,-.15),(1.42,2.7,.1),(1.3,2.25,.55)],[.38,.42,.42]);sl=path(q,[(1.3,2.3,.5),(1.02,2.25,1.2)],[.42,.44]);sq=q.copy();sq[:,1]=np.where(y<2.3,(y-2.3)*.62+2.3,y);sl=path(sq,[(1.3,2.3,.45),(1.02,2.3,1.3)],[.40,.46])*.8;a=su(a,sl,.2);a=a-.05*saw((y*.8+A(x)*.5-z*.8)*11+w*3,.72)
        sk=su(sk,ell(p,(0,1.02,.95),(.72,.62,.62))-.05*pleat(x*9+w*2),.25);d=su(su(b,sk,.25),a,.12);d=d-.03*saw((y*.7+A(x))*8+w*3)*st(z,-.2,.2)*(b<sk)*(y<3.4)
        # 곤룡포 가슴의 둥근 보와 허리띠
        rb=np.hypot(x,(y-3.25));d=d-.035*(st(.46-rb,0,.05))*st(z,.2,.4)-.02*st(.4-rb,0,.05)*st(z,.2,.4)*np.sin(np.arctan2(y-3.25,x)*5+rb*26)
        d=d-.05*np.exp(-((y-2.52)/.09)**2)*(b<.12);d=np.minimum(d,ell(q,(.45,.1,1.95),(.26,.16,.42)));return np.maximum(d,-y)
    def seat(p):
        q=mir(p);d=box(p,(0,.62,-.25),(1.55,.62,1.),.06);d=np.minimum(d,box(p,(0,2.2,-1.15),(1.5,2.2,.14),.06));d=ss(d,box(p,(0,3.0,-1.),(1.15,.85,.1),.04),.03);d=np.minimum(d,box(q,(1.55,1.75,-.2),(.14,.12,.95),.05));d=np.minimum(d,cap(q,(1.55,.0,.65),(1.55,1.8,.65),.12));return np.minimum(d,box(p,(0,4.45,-1.15),(.9,.16,.16),.08))
    def hd(p):
        def face(q):
            x,y,z=q.T;d=head(q,eye=.7,ear=.35,smile=.35,full=1.06);d=np.minimum(d,longbeard(q,.32,.15))
            # 익선관: 두 단 모자와 뒤에 솟은 뿔 둘
            h=np.maximum(ell(q,(0,.3,-.06),(.57,.4,.6)),.27-y);h=su(h,ell(q,(0,.62,-.2),(.45,.42,.42)),.05);h=np.minimum(h,np.maximum(ell(q,(0,.3,-.06),(.6,.5,.63)),A(y-.33)-.045));m=mir(q);return np.minimum(np.minimum(d,h),path(m,[(.2,.5,-.62),(.27,.9,-.6),(.22,1.16,-.5)],[.09,.1,.05]))
        return headat(face,(0,4.95,.0),.74,4,(.3,.36),.5)(p)
    def hn(p):
        d=hand(p,(-.98,2.3,1.5),(.28,-.02,1),(0,-1,0),(1,0,-.2),s=.95,curl=[.2,.2,.2,.25]);d=np.minimum(d,hand(p,(.98,2.42,1.5),(-.1,.42,1),(0,.9,-.35),(1,0,0),s=.95,curl=[.05,.04,.05,.08]));k=rot(p,(-.75,2.42,2.0),'x',-12);bk=box(k,(-.78,2.46,2.0),(.46,.055,.36),.02);bk=bk-.012*(A(k[:,0]+.78)>.03);return np.minimum(d,bk)
    return [bake(seat,(-1.9,-.05,-1.5),(1.9,4.8,1.),.03,5000,c,1),bake(body,(-2.,-.03,-1.5),(2.,4.7,2.6),.022,38000,c,1.2),bake(hd,(-.75,4.,-.8),(.75,6.1,.8),.0095,30000,c,.5),bake(hn,(-1.5,2.,1.2),(1.5,3.1,2.6),.013,6000,c,.5)]
@fig
def yi():
    c=bronze((74,84,74),(104,126,112),.36,1.5,.45)
    def body(p):
        x,y,z=p.T;q=mir(p);a=ang(p);w=noise(p,1.3,3)
        t=drum(p,[(.95,1.12,.9,0,0),(2.,.98,.74,0,0),(3.2,.74,.55,0,0),(3.9,.84,.6,0,0),(4.7,.9,.56,0,0),(5.05,.5,.4,0,0)])
        # 찰갑 비늘
        row=y*5.6;i=np.floor(row);u=(a*7.2+(i%2)*.5);fu=u-np.floor(u)-.5;fv=row-i;sc=st(.5-np.hypot(fu*1.05,(fv-.55)*.9),-.06,.1);t=t-.036*sc*(1-fv*.75)*(y<5.0)
        t=t-.05*np.exp(-((y-3.2)/.1)**2)-.06*np.exp(-(x/.06)**2)*st(z,0,.2)*(y<3.1)
        leg=path(q,[(.42,1.3,.02),(.45,.25,.08)],[.36,.27]);leg=np.minimum(leg,su(ell(q,(.47,.14,.28),(.24,.2,.5)),cap(q,(.45,.1,.06),(.45,.8,.04),.25,.29),.1));t=np.minimum(t,leg-.02*pleat(y*13+w*2))
        sh=ell(q,(1.02,4.55,0),(.36,.42,.44));sh=sh-.034*saw(-y*34,.75)-.012*pleat(np.arctan2(z,q[:,0]-.9)*13);ar=path(q,[(1.0,4.6,0),(1.24,3.7,.02),(1.02,3.0,.32)],[.32,.29,.22])-.028*saw((y+z*.4)*24+w*5);t=su(np.minimum(t,sh),ar,.05)
        return np.maximum(t,-y)
    def hd(p):
        def face(q):
            x,y,z=q.T;m=mir(q);d=head(q,eye=.72,ear=.0,smile=-.35,full=1.0,brow=1.7);d=np.minimum(d,longbeard(q,.3,.14))
            h=np.maximum(drum(q,[(.2,.62,.66,0,-.05),(.6,.55,.6,0,-.05),(1.0,.3,.33,0,-.05),(1.25,.07,.07,0,-.05)]),.2-y);h=np.minimum(h,np.maximum(ell(q,(0,.26,.1),(.78,.12,.86)),-(z+.1)*.6-.2));h=np.minimum(h,cap(q,(0,1.2,-.05),(0,1.95,-.05),.05,.02));h=np.minimum(h,ell(q,(0,1.55,-.05),(.13,.18,.13)));h=h-.02*np.exp(-(x/.05)**2)*(y>.3)
            fl=np.maximum(np.maximum(A(np.hypot(x/.66,(z+.08)/.68)-1)*.6-.05,A(y+.12)-.42),z-.22);return np.minimum(np.minimum(d,h),fl-.02*saw(y*42))
        return headat(face,(0,5.72,.05),.72,2,(.3,.36),.5)(p)
    def hn(p):
        d=hand(p,(-1.0,2.95,.4),(.15,-1,.35),(0,.3,1),(1,0,0),s=1.05,curl=[.8,.8,.8,.8]);d=np.minimum(d,hand(p,(1.0,2.95,.4),(-.1,-1,.35),(0,.3,1),(1,0,0),s=1.05,curl=[.8,.8,.8,.8]))
        sw=cap(p,(-.94,3.15,.56),(-1.0,.08,.72),.075,.05);sw=np.minimum(sw,ell(p,(-.945,2.62,.58),(.2,.045,.2)));return np.minimum(d,np.minimum(sw,cap(p,(-.94,2.6,.56),(-.93,3.3,.55),.085)))
    return [bake(body,(-1.8,-.03,-1.25),(1.8,5.4,1.2),.019,44000,c,1),bake(hd,(-.7,4.7,-.7),(.7,7.2,.8),.0095,26000,c,.5),bake(hn,(-1.6,.0,.1),(1.6,3.6,1.2),.014,6000,c,.5)]

# 사자 머리. 단위: 두개골 반지름 약 .75
def lionhead(p,mane=1.,mouth=.12,style='real'):
    x,y,z=p.T;q=mir(p);d=ell(p,(0,0,0),(.74,.72,.74));d=su(d,ell(p,(0,-.2,.68),(.42,.34,.44)),.22);d=su(d,ell(q,(.19,-.2,.98),(.21,.19,.2)),.07);d=su(d,path(p,[(0,.36,.58),(0,.1,1.0)],[.2,.17]),.14)
    d=su(d,ell(q,(.36,.36,.56),(.25,.12,.18)),.1);d=su(d,ell(q,(.52,-.1,.42),(.24,.28,.3)),.14)
    j=su(ell(p,(0,-.52-mouth,.62),(.33,.16,.42)),ell(p,(0,-.58-mouth,.9),(.2,.15,.16)),.1);d=su(d,j,.05);d=ss(d,ell(p,(0,-.40-mouth*.5,.98),(.33,.02+mouth*.5,.5)),.03)
    n=su(ell(p,(0,.05,1.1),(.19,.09,.1)),ell(p,(0,-.05,1.12),(.07,.1,.07)),.04);n=ss(n,ell(q,(.09,.0,1.2),(.04,.035,.06)),.02);d=su(d,n,.03);d=np.where(z>.8,d+.02*np.exp(-(x/.018)**2)*st(-y,.05,.1)*st(y,-.4,-.35),d)
    d=ss(d,ell(q,(.3,.2,.74),(.15,.09,.1)),.06);e=sph(q,(.3,.19,.62),.13);d=np.minimum(d,e);d=np.where(z>.4,d-.03*np.exp(-((y-.30+.25*(q[:,0]-.3)**2*8)/.03)**2)*st(.17-A(q[:,0]-.3),0,.05)-.022*np.exp(-((y-.10)/.025)**2)*st(.16-A(q[:,0]-.3),0,.05),d)
    for i in range(3):d=np.where(z>.8,d+.008*np.exp(-((y+.16+.055*i)/.012)**2)*st(q[:,0],.12,.16)*st(.36-q[:,0],0,.04),d)
    if mouth>.08:
        for s_ in(-1,1):
            tt=np.minimum(cap(p,(s_*.17,-.30,1.06),(s_*.17,-.45,1.07),.045,.008),cap(p,(s_*.14,-.52-mouth,.99),(s_*.14,-.36-mouth*.7,1.0),.04,.008));d=np.minimum(d,tt)
        d=np.minimum(d,ell(p,(0,-.46-mouth,.8),(.17,.05,.24)))
    if mane:
        w=noise(p,2.2,4);r=np.hypot(x,(y+.15));a=np.arctan2(x,y+.1);m=su(ell(p,(0,.05,-.42),(1.08*mane,1.12*mane,.72)),ell(p,(0,-.85,-.25),(.8*mane,.85*mane,.66)),.35)
        l=saw(a*15+np.sin(r*7+a*3)*1.6+w*2,.7);l2=saw(r*9+np.sin(a*15)*1.9+w*2,.8);l3=pleat(a*46+np.sin(r*7+a*3)*4+w*4);m=m-.10*l-.075*l2-.012*l3;hole=ell(p,(0,-.02,.75),(.68,.82,.72));m=ss(m,hole,.12);d=su(d,m,.06)
    er=ell(q,(.63,.66,-.02),(.2,.23,.11));er=ss(er,ell(q,(.62,.65,.1),(.12,.15,.09)),.04);return su(d,er,.04)
@fig
def merlion():
    c=stone((226,222,212),.42,1.,.05)
    def body(p):
        # 물결 받침 위에 곧추선 물고기 몸통. 꼬리는 뒤로 말린다
        x,y,z=p.T;t=path(p,[(0,.9,.45),(0,2.2,.35),(0,3.6,-.05),(0,4.9,-.1),(0,5.9,.0)],[1.25,1.38,1.28,1.15,1.05]);tl=path(p,[(0,1.0,-.2),(0,.75,-1.3),(0,1.4,-2.2),(0,2.5,-2.45)],[1.1,.72,.45,.26]);t=su(t,tl,.4)
        a=ang(p);row=y*3.1;i=np.floor(row);u=a*3.4+(i%2)*.5;fu=u-np.floor(u)-.5;fv=row-i;t=t-.10*st(.52-np.hypot(fu,(1-fv)*.62),-.05,.1)*(.35+.65*(1-fv))*st(5.4-y,0,.4)*st(z,-1.6,-1.)
        q=mir(p);f=ell(rot(q,(0,2.9,-2.5),'z',38),(0,3.6,-2.55),(.34,1.15,.16))-.03*pleat(q[:,0]*16+y*3);t=su(t,f,.1);fn=ell(rot(q,(1.2,2.4,.2),'z',30),(1.35,2.5,.1),(.2,.75,.5))-.03*pleat((y+z)*13);return su(t,fn,.1)
    def base(p):
        x,y,z=p.T;a=ang(p);r=np.hypot(x,z);h=.55+.32*np.sin(a*5)+.12*np.sin(a*13+r*4);d=np.maximum(r-2.75+.25*np.sin(a*9)+.25*y,y-h-.55*st(2.2-r,0,1.2));return np.maximum(d*.7,-y)-.05*pleat(y*9+np.sin(a*7)*1.5)*.6
    def hd(p):return lionhead(((rot(p,(0,6.9,.35),'x',-4))-V(0,6.9,.35))/1.32,1.02,.24)*1.32
    blue=stone((196,208,212),.45,1.,.06)
    return [bake(base,(-3.2,-.05,-3.2),(3.2,1.8,3.2),.05,8000,blue,1.2),bake(body,(-2.,.0,-3.4),(2.,6.4,2.),.026,34000,c,1.2),bake(hd,(-1.8,4.4,-1.6),(1.8,8.8,2.2),.019,40000,c,.9)]
@fig
def trafalgar():
    # 엎드린 청동 사자
    c=bronze((92,94,86),(112,126,114),.42,1.5,.35)
    def body(p):
        x,y,z=p.T;q=mir(p);b=su(ell(p,(0,1.0,-1.0),(.92,.95,1.9)),ell(p,(0,1.25,.65),(.95,1.15,1.05)),.5);b=su(b,ell(q,(.72,.8,-2.1),(.6,.85,.95)),.25)
        fl=path(q,[(.72,1.1,.7),(.8,.45,1.1),(.78,.32,2.5)],[.5,.36,.3]);fl=su(fl,ell(q,(.78,.28,2.75),(.4,.3,.5)),.12);bl=path(q,[(.95,.45,-2.2),(1.12,.3,-.9)],[.4,.26]);bl=su(bl,ell(q,(1.14,.24,-.7),(.32,.24,.42)),.1);d=su(su(b,fl,.2),bl,.15)
        for i in range(3):d=d+.035*np.exp(-((q[:,0]-.62-.16*i)/.03)**2)*st(z,2.7,2.9)*(y<.6)
        t=path(p,[(.2,.9,-2.8),(.9,.35,-3.2),(1.4,.25,-2.3)],[.17,.13,.12]);d=su(d,t,.1);d=su(d,ell(p,(1.42,.28,-2.1),(.2,.2,.36)),.08);d=d-.02*pleat((z*.6+y)*6+noise(p,1.5)*3)*st(-z,.0,.8);return np.maximum(d,-y)
    H=lambda p:lionhead((p-V(0,2.55,1.35))/.98,1.12,.0)*.98
    return [bake(body,(-2,-.03,-3.7),(2,2.6,3.5),.03,16000,c,1.3),bake(H,(-1.4,.7,-.1),(1.4,4.0,3.0),.02,26000,c,.8)]
@fig
def haetae():
    # 경복궁 해태. 신사 고마이누에도 쓴다
    c=stone((176,170,156),.36,.7,.13)
    def body(p):
        x,y,z=p.T;q=mir(p);b=su(ell(p,(0,.72,-.35),(.42,.62,.6)),ell(p,(0,1.05,.18),(.42,.62,.42)),.3);b=su(b,ell(q,(.36,.36,-.42),(.26,.36,.46)),.1);f=path(q,[(.28,1.05,.28),(.3,.5,.46),(.3,.14,.5)],[.2,.15,.14]);f=su(f,ell(q,(.3,.1,.64),(.17,.12,.24)),.06);k=ell(q,(.42,.1,.02),(.16,.11,.3));d=su(su(b,f,.08),k,.06)
        for i in range(2):d=d+.02*np.exp(-((q[:,0]-.25-.1*i)/.014)**2)*st(z,.62,.72)*(y<.25)
        a=np.arctan2(y-.7,z+.2);r=np.hypot(y-.7,z+.2);row=r*9;i=np.floor(row);u=a*5+(i%2)*.5;fu=u-np.floor(u)-.5;fv=row-i;d=d-.02*st(.5-np.hypot(fu,(1-fv)*.6),0,.1)*(z<.2)*(y>.3)
        d=su(d,ell(p,(0,.95,.6),(.15,.15,.1)),.04);t=path(p,[(0,.5,-.9),(0,1.0,-1.02),(0,1.45,-.85)],[.14,.2,.08])-.03*pleat(A(x)*30+y*6);return np.maximum(su(d,t,.05),-y)
    def hd(p):
        s=.46;q=(p-V(0,1.72,.36))/s;x,y,z=q.T;m=mir(q);d=lionhead(q,.0,.10);d=su(d,ell(m,(.42,-.28,.66),(.3,.22,.3)),.1);d=np.minimum(d,sph(m,(.32,.24,.68),.19));d=np.where(z>.4,d+.02*np.exp(-((np.hypot(m[:,0]-.32,y-.24)-.09)/.02)**2),d)
        # 소용돌이 갈기
        c1=curls(q,(0,.0,-.22),(.88,.92,.8),46,.2,lambda Q:(Q[:,2]<.18)&(Q[:,1]>-.75));return np.minimum(d,su(c1,ell(q,(0,.0,-.25),(.78,.82,.7)),.05))*s
    ped=lambda p:np.minimum(box(p,(0,-.42,-.1),(.62,.42,1.05),.03),np.minimum(box(p,(0,-.06,-.1),(.70,.07,1.13),.02),box(p,(0,-.8,-.1),(.72,.09,1.15),.02)))
    return put([bake(body,(-.8,-.03,-1.4),(.8,1.9,1.),.013,16000,c,.6),bake(hd,(-.6,1.1,-.3),(.6,2.4,1.1),.0098,18000,c,.4),bake(ped,(-.9,-1.,-1.4),(.9,.1,1.2),.03,1200,c,.6)],1.,(0,.88,0))
@fig
def fox():
    c=tint((206,202,192),[],.42,.6)
    def body(p):
        x,y,z=p.T;q=mir(p);b=su(ell(p,(0,.5,-.28),(.25,.4,.36)),ell(p,(0,.86,.06),(.2,.42,.21)),.22);b=su(b,ell(q,(.18,.26,-.22),(.15,.26,.32)),.08);f=path(q,[(.11,.85,.14),(.12,.4,.26),(.12,.08,.26)],[.1,.065,.06]);f=su(f,ell(q,(.12,.05,.34),(.075,.06,.13)),.04);d=su(su(b,f,.05),ell(q,(.2,.05,.1),(.075,.06,.18)),.04)
        t=path(p,[(0,.22,-.55),(0,.7,-.78),(0,1.35,-.62),(0,1.72,-.4)],[.09,.2,.19,.03])-.012*pleat(A(x)*50+y*9);d=su(d,t,.06)
        n=path(p,[(0,1.05,.08),(0,1.38,.2)],[.16,.13]);d=su(d,n,.1)
        h=su(ell(p,(0,1.5,.24),(.155,.145,.17)),path(p,[(0,1.48,.32),(0,1.43,.56)],[.09,.035]),.08);h=su(h,path(q,[(.09,1.58,.18),(.12,1.80,.17)],[.06,.012]),.03);h=ss(h,path(q,[(.095,1.62,.22),(.118,1.74,.205)],[.03,.008]),.01);h=h-.012*np.exp(-((y-1.515-.25*(q[:,0]-.07))/.012)**2)*st(q[:,0],.04,.06)*st(.14-q[:,0],0,.02)*(z>.3);h=h+.008*np.exp(-((y-1.408)/.007)**2)*(z>.42);h=np.minimum(h,sph(p,(0,1.45,.595),.022));return np.maximum(su(d,h,.03),-y)
    def bib(p):
        x,y,z=p.T;d=np.maximum(ell(p,(0,.99,.05),(.262,.30,.262)),np.maximum(y-1.235,.93-.10*np.cos(ang(p)*1.0)-y))-.012*pleat(ang(p)*9);k=np.maximum(A(np.hypot(x,z-.13)-.165)-.022,A(y-1.225)-.022);return np.minimum(d,k)
    ped=lambda p:np.minimum(box(p,(0,-.5,-.08),(.42,.5,.66),.02),np.minimum(box(p,(0,-.05,-.08),(.48,.06,.72),.02),box(p,(0,-.95,-.08),(.52,.09,.78),.02)))
    return put([bake(body,(-.5,-.02,-1.1),(.5,1.9,.75),.0098,24000,c,.4),bake(bib,(-.32,.7,-.3),(.32,1.32,.4),.0098,2500,tint((178,36,28),[],.45),.4),bake(ped,(-.7,-1.1,-1.),(.7,.1,.8),.03,1000,c,.6)],1.,(0,1.03,0))
@fig
def sphinx():
    c0=stone((206,172,120),.4,3.,.1)
    def c(P,N,o,e):return c0(P,N,o,e)*(1-.12*np.exp(-((P[:,1]*1.1+noise(P,.12,3)*1.2)%1.9-.5)**2/.05))[:,None]
    er=lambda p:.13*np.sin(p[:,1]*4.6+noise(p,.14,2)*4)+.34*noise(p,.33,4)+.2*noise(p,1.1,6)
    def body(p):
        x,y,z=p.T;q=mir(p);b=su(ell(p,(0,4.5,-20),(7.6,7.8,24)),box(p,(0,3,-20),(7.2,3.4,21),2.),3.);b=su(b,ell(q,(6.6,3.6,-34),(4.2,6.2,8)),2.);b=su(b,ell(p,(0,7.,.5),(5.8,7.4,5.6)),2.5)
        b=b+er(p)*.9;pw=box(q,(6.4,1.7,13),(2.35,1.9,15.5),1.3)+.10*np.sin(y*5.5);pw=su(pw,ell(q,(6.4,1.4,28),(2.7,1.6,2.6)),.5)
        for i in range(3):pw=pw+.25*np.exp(-((q[:,0]-5.2-1.2*i)/.14)**2)*st(z,27.5,29)
        d=su(b,pw,.6);d=np.minimum(d,box(p,(0,1.7,7.2),(1.1,1.9,.4),.05));return np.maximum(d,-y)
    def hd(p):
        def face(q):
            x,y,z=q.T;d=head(q,eye=.95,ear=.55,smile=.1,full=1.1,brow=.9);d=ss(d,ell(q,(0,-.09,.62),(.12,.16,.12)),.05)
            # 네메스: 이마띠, 옆으로 벌어진 자락, 가로 줄무늬
            n=ell(q,(0,.12,-.2),(.68,.62,.62));wd=np.interp(y,[-1.1,-.6,-.1,.4,.75],[.98,.98,.82,.62,.36]).astype(F);w_=np.maximum(np.maximum(A(x)-wd,A(z+.30+.12*y)-.24),np.maximum(-y-1.05,y-.62))*.8-.05;n=su(n,w_,.15);L=np.where(z>.12,y-.36,np.where(A(x)<.42,9*st(z,.0,.1),-1));n=si(n,-np.maximum(L*-1,-9) if 0 else np.where((z>.12)&(y<.36)&(A(x)<.52),.2,-9),.05);n=n-.018*pleat(y*34,.9)*st(A(x),.4,.55)*st(.5-z,0,.3)
            d=np.minimum(d,n);d=np.minimum(d,np.maximum(ell(q,(0,.12,-.14),(.62,.6,.71)),A(y-.40)-.045));return d+.014*noise(q,4,2)+.008*noise(q,12,3)
        def g(p):
            q=(p-V(0,15.7,3.0))/4.2;d=su(face(q),cap(q,(0,-.35,-.1),(0,-1.4,-.2),.44,.62),.15)*4.2;return d+er(p)*.35*st(13.6-p[:,1],0,2)
        return g(p)
    return [bake(body,(-12,-.3,-45),(12,15.4,32),.24,38000,c,8),bake(hd,(-5.4,8.,-2.6),(5.4,20.6,6.8),.062,40000,c,3)]
@fig
def nanba():
    G=(62,116,88);def_=None
    def shell(p):
        x,y,z=p.T;q=mir(p);b=su(ell(p,(0,6.6,-4.2),(5.7,5.6,4.6)),box(p,(0,3.4,-4.),(5.,3.4,3.6),1.2),1.);u=su(ell(p,(0,7.0,-.6),(4.9,1.5,3.1)),ell(q,(1.9,6.9,1.3),(1.9,1.15,1.4)),.6);u=su(u,ell(q,(4.4,5.6,-1.2),(1.4,2.6,2.4)),.6);d=su(b,u,.7)
        # 무대가 되는 벌린 입
        d=ss(d,box(p,(0,3.5,.6),(3.9,2.35,4.2),.9),.35);d=su(d,box(p,(0,.75,-.2),(4.9,.62,2.6),.5),.3);n=su(ell(p,(0,8.0,1.7),(1.35,.85,1.)),ell(q,(1.0,7.75,1.7),(.75,.62,.8)),.3);n=ss(n,ell(q,(.8,7.55,2.6),(.36,.3,.5)),.1);d=su(d,n,.25)
        d=su(d,ell(q,(2.3,10.55,-.2),(2.1,.62,1.5)),.35)-.0;e=ell(q,(4.5,10.6,-3.6),(1.0,1.5,.7));e=ss(e,ell(q,(4.4,10.5,-3.),(.6,1.05,.5)),.1);d=su(d,e,.3)
        r=np.hypot(x,y-6);a=np.arctan2(x,y-6);m=ell(p,(0,6.3,-6.2),(7.,6.6,2.6));m=m-.42*saw(a*11+np.sin(r*1.6)*1.4,.7);m=np.minimum(m,curls(p,(0,6.4,-5.6),(6.3,6.1,2.6),70,1.05,lambda Q:(Q[:,1]>3)&(Q[:,2]>-6.2)));d=np.minimum(d,m);return np.maximum(d,-y)
    def eyes(p):q=mir(p);return np.minimum(sph(q,(2.25,9.3,.35),1.28),9)
    def teeth(p):
        q=mir(p);d=np.full(len(p),9,F)
        for i in range(5):
            u=.42+.82*i;zz=2.35-.09*i*i;d=np.minimum(d,box(q,(u,5.72,zz),(.36,.36,.24),.12));d=np.minimum(d,box(q,(u,1.55,1.9-.07*i*i),(.36,.3,.22),.12))
        return np.minimum(d,cap(q,(3.75,6.1,1.9),(3.75,4.6,2.1),.36,.05))
    c=tint(G,[(lambda P:(np.hypot(A(P[:,0])-2.3,(P[:,1]-10.55)*1.6)<1.9)&(P[:,2]>-.8)&(P[:,1]>10.2),(54,64,58)),(lambda P:(A(P[:,0])<3.95)&(P[:,1]>1.05)&(P[:,1]<5.9)&(P[:,2]<2.2)&(P[:,2]>-4.4),(150,40,34)),(lambda P:P[:,1]<-9,G)],.42,3)
    ec=tint((238,234,224),[],.6);iris=lambda k,w:lambda p:np.maximum(sph(mir(p),(2.25,9.3,.35),1.28+w),np.hypot(A(p[:,0])-2.2,p[:,1]-9.22)-k)
    nose=lambda p:np.maximum(ell(p,(0,8.0,1.75),(1.45,.93,1.1)),ss(ell(p,(0,8.0,1.75),(1.45,.93,1.1)),ell(mir(p),(.72,7.6,2.75),(.32,.26,.45)),.08))
    return [bake(shell,(-7.6,-.05,-9),(7.6,13.3,3.8),.085,44000,c,2.5),bake(eyes,(-3.8,7.8,-1.2),(3.8,10.8,1.9),.08,2400,ec,2),bake(iris(.8,.05),(-3.4,8,1.),(3.4,10.4,2.),.05,900,tint((206,160,56),[],.8),1),bake(iris(.4,.1),(-3.,8.5,1.),(3.,9.9,2.),.04,600,tint((20,18,16),[],.9),1),bake(nose,(-1.7,6.9,.4),(1.7,9.1,3.1),.05,3000,tint((204,158,62),[],.5),1.4),bake(teeth,(-4.4,1,.6),(4.4,6.3,2.8),.05,5000,tint((226,196,120),[],.5),1)]
def drape(sex=0,seed=0):
    # 성당 지붕과 다리 난간에 서는 석상. 키 1
    def f(p):
        x,y,z=p.T;q=mir(p);a=ang(p);w=noise(p,7,seed);t=drum(p,[(.0,.155,.135,0,0),(.3,.13,.115,0,0),(.55,.12,.095,0,0),(.72,.135,.092,0,0),(.815,.115,.078,0,0),(.85,.05,.05,0,0)]);t=t-(.022*(1-st(y,.45,.75))+.005)*saw(a*8+w*2.5,.62);dg=y+x*.8*(1 if seed%2 else -1);t=t-.018*st(z,-.02,.05)*np.exp(-((dg-.55)/.11)**2)*(.4+.6*saw(dg*70+w*3))
        sd=1 if seed%2 else -1;l=path(p,[(.115*sd,.78,0),(.165*sd,.62,.02),(.05*sd,.6,.12)],[.048,.043,.026])-.006*saw((y+z)*80+w*3);r=path(p,[(-.115*sd,.78,0),(-.175*sd,.65,.04),(-.21*sd,.74,.12)],[.048,.04,.024])-.006*saw((y-z)*80+w*3);t=su(su(t,l,.03),r,.03);t=np.minimum(t,sph(p,(-.215*sd,.765,.13),.023));t=np.minimum(t,cap(p,(-.21*sd,.76,.135),(-.21*sd,1.0,.16),.007));return np.maximum(t,-y)
    def g(p):
        def fc(q):
            x,y,z=q.T;d=head(q,eye=.8,ear=.0,smile=0,full=.92);d=np.minimum(d,longbeard(q,.18,.2));h=ell(q,(0,.12,-.14),(.6,.62,.62));h=si(h,-np.where(z>0,y-.32+.5*np.clip(A(x)-.2,0,1),9*0-1.),.05);return np.minimum(d,h-.03*saw(ang(q)*11+y*8+noise(q,3)*3))
        return headat(fc,(0,.905,.012),.092,4,(.3,.36),.5)(p)
    return f,g
@fig
def saint():
    c=stone((214,204,184),.4,.4,.08);f,g=drape(1,1);return put([bake(f,(-.3,-.005,-.2),(.3,1.02,.22),.0062,6500,c,.16),bake(g,(-.09,.8,-.1),(.09,1.0,.1),.0024,4500,c,.05)],1.)

if __name__=='__main__':
    a=sys.argv[1];os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    for n in (M if a=='all' else a.split(',')):save(n,M[n]())
