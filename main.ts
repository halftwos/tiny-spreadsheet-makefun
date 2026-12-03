import*as fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=c=>({e:c}),isE=v=>v!=null&&typeof v=='object',T=v=>typeof v;
const[DV,VA,RF,NM,NA,NU,CI]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(E);
const TK=/^\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/;
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(s){const ts=[];let m,a=0;while(s.slice(a).trim()){m=s.slice(a).match(TK);a+=m[0].length;const g=m.findIndex((x,j)=>j&&x!=null)-1,v=m[g+1];ts.push([g,g==0?+v:g==1?v.slice(1,-1).replaceAll('""','"'):g==2?v.replaceAll('$',''):g==3?v.toUpperCase():v])}let i=0;const pk=()=>ts[i]?.[0]==4?ts[i][1]:0,op=v=>pk()==v,cell=s=>[s.charCodeAt(0)-64,+s.slice(1)],prim=()=>{const t=ts[i++];if(t[0]<2)return['l',t[1]];if(t[0]==2){const[p,q]=t[1].split(':'),a=cell(p),b=q?cell(q):a;return q?['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:['r',a[0],a[1]]}if(t[0]==3){if(op('(')){i++;const g=[];while(!op(')'))g.push(ex(1)),op(',')&&i++;i++;return['f',t[1],g]}return t[1]=='TRUE'||t[1]=='FALSE'?['l',t[1]=='TRUE']:['w',t[1]]}const e=ex(1);return i++,e},un=()=>'+-'.includes(pk())?['n',ts[i++][1],un()]:prim(),pct=()=>{let a=un();while(op('%'))a=['p',a],i++;return a},ex=m=>{let a=pct(),o;while((o=pk())in P&&P[o]>=m)a=['b',o,a,(i++,ex(P[o]+1))];return a};return ex(1)}
const rect=n=>n[0]=='g'?n.slice(1):n[0]=='r'?[n[1],n[2],n[1],n[2]]:null;
function run(text){
const cells=new Map();
for(const line of text.split('\n'))if(line){const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r};if(s[0]=='=')x.ast=parse(s.slice(1));else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells.set(r*32+c,x)}
const forms=[...cells.values()].filter(x=>x.ast);
for(const f of forms){const set=new Set(),st=[f.ast];while(st.length){const n=st.pop();if(n[0]=='r'||n[0]=='g'){const q=rect(n);for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])set.add(g)}else if(n[0]=='b')st.push(n[2],n[3]);else if('np'.includes(n[0]))st.push(n[2]??n[1]);else if(n[0]=='f')st.push(...n[2])}f.d=set}
let mk=0;
for(const f of forms){const st=[...f.d],s=++mk;while(st.length){const g=st.pop();if(g===f){f.z=1;break}if(g.s==s)continue;g.s=s;st.push(...g.d)}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(x.z)return CI;if(!('v'in x)){try{const v=ev(x.ast);x.v=v==null?0:v}catch(e){x.v=e}}return x.v};
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(isE(v))throw v;if(v==null)return 0;if(T(v)!='string')return T(v)=='number'?v:v?1:0;const m=NT.exec(v);if(!m)throw VA;return m[2]?+m[1]/100:+m[1]};
const toS=v=>{if(isE(v))throw v;return T(v)=='string'?v:v==null?'':T(v)=='boolean'?v?'TRUE':'FALSE':String(Number(v.toPrecision(15)))};
const toB=v=>{if(isE(v))throw v;if(v==null)return false;if(T(v)!='string')return T(v)=='boolean'?v:v!==0;const u=v.toUpperCase();if(u=='TRUE'||u=='FALSE')return u=='TRUE';throw VA};
const fin=x=>Number.isFinite(x)?x:NU,wh=Math.trunc,cnt=(a,l,h)=>a.length>=l&&a.length<=h,rank=v=>T(v)=='number'?0:T(v)=='string'?1:2;
const wn=(a,i)=>wh(toN(ev(a[i])));
const df=(v,o)=>v==null?T(o)=='number'?0:T(o)=='string'?'':false:v;
const ord=(a,b)=>{a=df(a,b);b=df(b,a);const ra=rank(a),d=ra-rank(b);if(d)return d<0?-1:1;if(ra==1){a=a.toLowerCase();b=b.toLowerCase();return a<b?-1:a>b?1:0}return +a<+b?-1:+a>+b?1:0};
const vals=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=as=>{const o=[];for(const a of as){const q=rect(a);if(q){for(const v of vals(q)){if(isE(v))throw v;if(T(v)=='number')o.push(v)}}else o.push(toN(ev(a)))}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||isE(x)||rank(x)-rank(v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const agg=(a,hi)=>{const x=nums(a);let m=x.length?x[0]:0;for(const v of x)if(hi?v>m:v<m)m=v;return m};
const vr=a=>{const v=ev(a[0]);if(isE(v))throw v;if(v==null)throw NA;const q=rect(a[1]);if(!q)throw VA;return[v,q]};
const side=(a,l)=>{if(!cnt(a,1,2))throw VA;const t=toS(ev(a[0])),n=a.length==2?wn(a,1):1;if(n<0)throw VA;return l?t.slice(0,n):t.slice(-n||t.length)};
const part=(a,k)=>{if(!cnt(a,1,1))throw VA;const n=wh(toN(ev(a[0])));if(n<61||n>2958465)throw NU;const d=new Date((n-25569)*864e5);return d['getUTC'+['FullYear','Month','Date'][k]]()+(k==1)};
const F={
SUM:a=>fin(nums(a).reduce((s,x)=>s+x,0)),
AVERAGE:a=>{const x=nums(a);return x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):DV},
MIN:a=>agg(a,0),MAX:a=>agg(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of vals(q))n+=T(v)=='number';continue}try{const v=ev(x);n+=T(v)=='number'||T(v)=='boolean'||T(v)=='string'&&!isE(toN(v))}catch{}}return n},
IF:a=>{if(!cnt(a,2,3))throw VA;return toB(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))throw VA;const[v,q]=vr(a),col=wn(a,2),ap=a.length==4?toB(ev(a[3])):true;if(col<1)throw VA;if(col>q[2]-q[0]+1)throw RF;const k=look(v,vals([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)throw NA;return get(q[0]+col-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))throw VA;const q=rect(a[0]);if(!q)throw VA;let row=wn(a,1),col=a.length==3?wn(a,2):q[1]==q[3]&&q[2]>q[0]?row:1;if(a.length<3&&col==row)row=1;if(row<1||col<1)throw VA;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw RF;return get(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{if(!cnt(a,2,3))throw VA;const[v,q]=vr(a),t=a.length==3?Math.sign(wn(a,2)):1;if(q[1]!=q[3]&&q[0]!=q[2])throw NA;const k=look(v,vals(q),t);if(k<0)throw NA;return k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?vals(q):[ev(x)])s+=toS(v)}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))throw VA;return toS(ev(a[0])).length},
DATE:a=>{if(!cnt(a,3,3))throw VA;const p=a.map((_,i)=>wn(a,i));if(p[0]<1900||p[0]>9999)throw NU;const t=new Date(0);t.setUTCFullYear(0,p[0]*12+p[1]-1,1);const s=t/864e5+p[2]-1+25569;if(s<61||s>2958465)throw NU;return s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
const AR={'+':(x,y)=>x+y,'-':(x,y)=>x-y,'*':(x,y)=>x*y};
const evs=n=>{try{return ev(n)}catch(e){return e}};
function ev(n){const k=n[0];if(k=='l')return n[1];if(k=='r')return get(n[1],n[2]);if(k=='g'||k=='w')return k=='g'?VA:NM;if(k=='n')return n[1]=='+'?ev(n[2]):-toN(ev(n[2]))||0;if(k=='p')return toN(ev(n[1]))/100;if(k=='f')return Object.hasOwn(F,n[1])?F[n[1]](n[2]):NM;const op=n[1],a=evs(n[2]),b=evs(n[3]);if(op=='&')return toS(a)+toS(b);if('+-*/^'.includes(op)){const x=toN(a),y=toN(b);if(op in AR)return fin(AR[op](x,y));if(op=='/')return !y?DV:fin(x/y);if(!x)return y===0?NU:y<0?DV:0;const p=Math.pow(x,y);return Number.isNaN(p)?NU:fin(p)}if(isE(a))throw a;if(isE(b))throw b;const o=ord(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const fmt=v=>isE(v)?v.e:T(v)=='boolean'?v?'TRUE':'FALSE':T(v)=='string'?JSON.stringify(v):String(v||0);
return forms.map(f=>String.fromCharCode(64+f.c)+f.r+'\t'+fmt(get(f.c,f.r))+'\n').join('')}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
