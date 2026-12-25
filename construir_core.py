# Genera core.js: el intérprete de frases y los cálculos de la app, para la función «siri» de Supabase.
s=open('index.html',encoding='utf-8').read()
def tramo(a,b,incl_b=False):
    i=s.index(a);j=s.index(b,i)
    if incl_b: j=s.index('\n',j)+1
    return s[i:j]
def linea(a):
    i=s.index(a);j=s.index('\n',i);return s[i:j+1]
r1=tramo('const esc=','/* ---------- iconos')
def sust(t,old,new):
    assert t.count(old)==1,old; return t.replace(old,new)
r1=sust(r1,"const hoy=()=>dStr(new Date());","const hoy=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());")
r1=sust(r1,"let db=null,user=null,assets=null;","let db={doc:p=>({set:o=>env.set(p,o),delete:()=>env.del(p)})},user=null,assets=null;")
import re
r1=re.sub(r"const toast=t=>\{[^\n]*","const toast=t=>{};",r1,count=1)
r2=tramo('const KW=[',"return'Otros'}",True)
r3=linea('const normT=')+linea('const keyT=')
# En Siri un fallo al guardar tiene que llegar al usuario: aquí put y del no se lo callan.
r4=linea('const colPath=')+"async function put(p,o){await db.doc(p).set(o);return true}\nasync function del(p){await db.doc(p).delete();return true}\n"
r5=linea('const esBanco=')
r6=tramo('/* ---------- asistente: pedirle','function pintaAg(')
r6=re.sub(r"function confirmar\(txt\)\{[^\n]*","function confirmar(txt){return env.confirmar(txt)}",r6,count=1)
r7=linea('async function addCompra(')+linea('const gastoCat=')+linea('const ahorrado=')
pre="""const document={createElement:()=>({}),body:{appendChild(){}}},location={hash:''},history={replaceState(){}},scrollTo=()=>{},innerHeight=800;
const $=()=>({close(){},showModal(){},addEventListener(){},classList:{toggle(){}},value:'',textContent:'',hidden:false,innerHTML:'',scrollTop:0,focus(){}});
const render=()=>{},go=()=>{},pintaAg=()=>{};
"""
core='"use strict";\n'+pre+r1+r2+r3+r4+r5+r7+r6+"\nreturn {S,entender,AG:()=>AG,hoy};\n"
open('core.js','w',encoding='utf-8',newline='\n').write(core)
import hashlib
print('core.js',len(core),'sha256',hashlib.sha256(core.encode()).hexdigest())
