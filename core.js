"use strict";
const document={createElement:()=>({}),body:{appendChild(){}}},location={hash:''},history={replaceState(){}},scrollTo=()=>{},innerHeight=800;
const $=()=>({close(){},showModal(){},addEventListener(){},classList:{toggle(){}},value:'',textContent:'',hidden:false,innerHTML:'',scrollTop:0,focus(){}});
const render=()=>{},go=()=>{},pintaAg=()=>{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fE=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
const fE0=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur=n=>fE.format(n||0), eur0=n=>fE0.format(Math.round(n||0));
const pad=n=>String(n).padStart(2,'0');
const dStr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoy=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
const parseD=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const fmtD=s=>parseD(s).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
const fmtDc=s=>parseD(s).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MESc=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const ymAdd=(ym,n)=>{const[y,m]=ym.split('-').map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const ymName=ym=>{const[y,m]=ym.split('-').map(Number);return MES[m-1]+' '+y};
const daysBetween=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return dStr(d)};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);

const CATS={
 casa:['Supermercado','Hipoteca / alquiler','Luz','Agua','Gas','Internet y móvil','Comunidad','Seguros','IBI e impuestos','Hogar y limpieza','Muebles y arreglos','Restaurantes','Ocio y viajes','Transporte','Salud','Mascotas','Regalos','Otros'],
 barco:['Amarre','Combustible','Mantenimiento','Varada y pintura','Seguro','Equipamiento','Tasas y papeles','Limpieza','Otros'],
 personal:['Ropa','Ocio','Comidas fuera','Salud y belleza','Transporte','Deporte','Regalos','Caprichos','Nómina','Otros']};
const PAL=['#ff5a3c','#135d8c','#ffc21a','#1b8a5a','#8a4fff','#e8579b','#00a3a3','#ff9a1f','#5b6b7f','#c2410c','#2563eb','#7c9a2d','#a16207','#0e7490','#be185d','#4b5563','#d97706','#64748b'];
const catColor=(amb,c)=>{const l=CATS[amb]||CATS.casa;const i=l.indexOf(c);return PAL[(i<0?l.length-1:i)%PAL.length]};
const ini=s=>String(s||'?').trim().slice(0,1).toUpperCase();

const S={frec:[],cq:'',recOpen:false,movs:[],fijos:[],compra:[],metas:[],aportes:[],partidas:[],puntuales:[],tareas:[],mios:[],cfg:null,me:null,names:{},tab:'inicio',mes:hoy().slice(0,7),filtro:'todo',q:'',ok:{},err:''};
let db={doc:p=>({set:o=>env.set(p,o),delete:()=>env.del(p)})},user=null,assets=null;
const toast=t=>{};

/* ---------- miembros ---------- */
const mem=()=>S.cfg?.miembros||[];
const nombre=id=>{if(!id)return'—';if(id===CJ)return'la cuenta conjunta';const cn=S.cfg?.nombres?.[id];if(cn)return cn;const n=S.names[id];if(n)return n.split(' ')[0];return id===S.me?'Tú':(mem()[0]===id?'Persona 1':'Persona 2')};
const meId=()=>{const u=S.uid;if(!u)return null;if(mem().includes(u))return u;const c=S.cfg?.cuentas||{};for(const k in c)if(c[k]===u)return k;return u};
const otro=()=>mem().find(x=>x!==S.me);
async function loadNames(){const ids=mem().filter(x=>/^u_/.test(x));if(!user||!ids.length)return;try{const ps=await user.profiles(ids);for(const id of mem())S.names[id]=ps?.[id]?.name||'';render()}catch(e){}}

/* ---------- cálculos ---------- */
const shared=()=>S.movs.filter(m=>m.ambito==='casa'||m.ambito==='barco');
const signo=m=>m.tipo==='ingreso'?-1:1;
function balance(amb){
  const[a,b]=mem();if(!a||!b)return null;
  const n={[a]:0,[b]:0};
  for(const m of S.movs){if(m.ambito!==amb)continue;const v=+m.importe||0;
    if(m.tipo==='aporte'||m.paga===CJ)continue;
    if(m.tipo==='liq'){if(m.de in n)n[m.de]+=v;if(m.a in n)n[m.a]-=v;continue}
    if(m.debe!=null&&m.tipo==='gasto'&&m.paga in n){const o=m.paga===a?b:a;n[m.paga]+=+m.debe;n[o]-=+m.debe;continue}
    const x=v*signo(m);if(m.paga in n)n[m.paga]+=x;const p=(m.parte??50)/100;n[a]-=x*p;n[b]-=x*(1-p)}
  const deb=n[a]<0?a:b,cre=deb===a?b:a;return{deb,cre,imp:Math.round(Math.abs(n[a])*100+1e-6)/100}}
const noG=m=>m.tipo==='liq'||m.tipo==='aporte';
const CJ='conjunta';
function conjunta(){let sal=0,mes=0;const ym=hoy().slice(0,7);for(const m of S.movs){const v=+m.importe||0;if(m.tipo==='aporte')sal+=v;else if(m.paga===CJ&&m.tipo!=='liq'){sal-=v*signo(m);if(m.fecha?.startsWith(ym)&&m.tipo==='gasto')mes+=v}}return{sal,mes}}
function gastoMes(ym,amb){return S.movs.filter(m=>!noG(m)&&m.fecha?.startsWith(ym)&&(amb?m.ambito===amb:true)).reduce((s,m)=>s+(+m.importe||0)*signo(m),0)}
function miParte(ym){const[a]=mem();let s=0;for(const m of shared()){if(noG(m)||!m.fecha?.startsWith(ym))continue;const p=(m.parte??50)/100;s+=(+m.importe||0)*signo(m)*(S.me===a?p:1-p)}return s}
function porCat(list,amb){const o={};for(const m of list){if(noG(m))continue;o[m.cat||'Otros']=(o[m.cat||'Otros']||0)+(+m.importe||0)*signo(m)}return Object.entries(o).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1])}
const fijoEnMes=(f,ym)=>{const[,m]=ym.split('-').map(Number);const fr=+f.frec||1;return(((m-(+f.mes||1))%fr)+fr)%fr===0};
function prevision(amb){
  const cur=hoy().slice(0,7),out=[];
  const past=[1,2,3].map(i=>ymAdd(cur,-i));
  const varAvg=past.reduce((s,ym)=>s+S.movs.filter(m=>m.tipo==='gasto'&&!m.fijoId&&m.fecha?.startsWith(ym)&&(amb?m.ambito===amb:m.ambito!=='personal')).reduce((t,m)=>t+(+m.importe||0),0),0)/3;
  const pl=S.partidas.filter(x=>amb?x.ambito===amb:true),lim=pl.reduce((s,x)=>s+(+x.limite||0),0);
  for(let i=0;i<12;i++){const ym=ymAdd(cur,i);const fijo=S.fijos.filter(f=>(amb?f.ambito===amb:true)&&fijoEnMes(f,ym)).reduce((s,f)=>s+(+f.importe||0),0);
    const p=S.puntuales.filter(x=>!x.hecho&&(amb?x.ambito===amb:true)&&x.fecha?.startsWith(ym)).reduce((s,x)=>s+(+x.importe||0),0);
    out.push({ym,fijo,v:pl.length?lim:varAvg,p,lim:!!pl.length})}
  return out}
function proximosFijos(dias,amb){
  const t=hoy(),lim=addDays(t,dias),out=[];
  for(const f of S.fijos){if(amb&&f.ambito!==amb)continue;
    for(let i=0;i<13;i++){const ym=ymAdd(t.slice(0,7),i);if(!fijoEnMes(f,ym))continue;
      const[y,m]=ym.split('-').map(Number);const last=new Date(y,m,0).getDate();const fecha=ym+'-'+pad(Math.min(+f.dia||1,last));
      const pagado=S.movs.some(x=>x.fijoId===f.id&&x.fecha?.startsWith(ym));
      if(pagado)continue;if(fecha>lim)break;out.push({f,fecha,ym});break}}
  return out.sort((a,b)=>a.fecha<b.fecha?-1:1)}
function estadoTarea(t){const due=t.ultima?addDays(t.ultima,+t.cada||7):hoy();const d=daysBetween(hoy(),due);return{due,d}}
function turnoDe(t){if(t.quien&&t.quien!=='turno')return t.quien;const ms=mem();if(ms.length<2)return ms[0];return t.hechoPor?ms.find(x=>x!==t.hechoPor):ms[0]}

const KW=[[/farmacia|parafarm|cl[ií]nica|dentist|[oó]ptica|m[eé]dic/,'Salud'],[/repsol|cepsa|galp|\bbp\b|shell|gasolin|carburante|parking|aparcamiento|peaje|autopista|ausa|taxi|renfe|alsa|uber|cabify|itv/,'Transporte'],
  [/restaurante|cafeter|caf[eé]\b|\bbar\b|pizzer|bocater|tapas|burger|mcdonald|telepizza|glovo|just eat|cervecer|tasca|taberna/,'Restaurantes'],[/mercadona|froiz|gadis|eroski|carrefour|lidl|aldi|dia\b|alcampo|hipercor|vegalsa|supermerc|fruter|carnicer|panader|pescader/,'Supermercado'],
  [/leroy|ikea|bricomart|bricor|ferreter|brico|aki\b/,'Muebles y arreglos'],[/veterin|mascot|kiwoko|tiendanimal/,'Mascotas'],[/endesa|iberdrola|naturgy|holaluz|fenosa|electric/,'Luz'],[/movistar|vodafone|orange|digi\b|jazztel|masmovil|pepephone|simyo|o2\b|lowi/,'Internet y móvil'],
  [/mapfre|allianz|axa\b|seguro|mutua|linea directa|l[ií]nea directa|generali/,'Seguros'],[/ayuntamiento|concello|\bibi\b|hacienda|aeat|tasa/,'IBI e impuestos'],[/aqualia|viaqua|augas|agua/,'Agua'],[/booking|airbnb|ryanair|vueling|iberia|hotel|cine|netflix|spotify|hbo|disney|prime video/,'Ocio y viajes'],
  [/amazon|zara|primark|decathlon|el corte ingl/,'Otros']];
const normC=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function catBanco(desc){const k=normC(desc);if(k){const prev=S.movs.filter(m=>m.tipo==='gasto'&&m.ambito==='casa'&&normC(m.concepto)===k).sort((a,b)=>a.fecha<b.fecha?1:-1)[0];if(prev?.cat)return prev.cat}
  const t=String(desc).toLowerCase();for(const[re,c]of KW)if(re.test(t))return c;return'Otros'}
const normT=t=>{t=String(t).trim().replace(/\s+/g,' ');return t?t[0].toUpperCase()+t.slice(1).toLowerCase():''};
const keyT=t=>normT(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,60);
const colPath=m=>m.ambito==='personal'?'data/users/'+S.uid:'movs';
async function put(path,obj){try{await db.doc(path).set(obj);return true}catch(e){toast(e?.code==='permission-denied'||/perm/i.test(e?.message||'')?'No tienes permiso para guardar: entra con tu usuario de la casa.':'No se ha podido guardar. Prueba otra vez.');return false}}
async function del(path){try{await db.doc(path).delete();return true}catch(e){toast('No se ha podido borrar.');return false}}
const esBanco=m=>!!m&&(!!m.banco||/^rv\d/.test(m.id||''));
async function addCompra(txt){txt=String(txt).trim();if(!txt||!db)return;const id=nid();if(S.compra.some(c=>!c.hecho&&keyT(c.t)===keyT(txt))){toast('Ya está en la lista');return}await put('compra/'+id,{id,t:txt.slice(0,60),hecho:false,quien:S.me,ts:Date.now()});const k=keyT(txt);if(k){const o=S.frec.find(f=>f.id===k);try{await db.doc('frecuentes/'+k).set({id:k,t:normT(txt).slice(0,60),n:(+o?.n||0)+1,ts:Date.now()})}catch(e){}}}
const gastoCat=(ym,amb,cat)=>S.movs.filter(m=>!noG(m)&&m.ambito===amb&&m.cat===cat&&m.fecha?.startsWith(ym)).reduce((t,m)=>t+(+m.importe||0)*signo(m),0);
const ahorrado=id=>S.aportes.filter(a=>a.meta===id).reduce((s,a)=>s+(+a.importe||0),0);
/* ---------- asistente: pedirle cosas a la app ---------- */
let AG=[];
const quienId=q=>q==='otro'?otro():q==='conjunta'?CJ:q==='ambos'?'ambos':q==='turno'?'turno':S.me;
const quienTxt=id=>id===CJ?'conjunta':id===S.me?'yo':id===otro()?'otro':id;
const r2=n=>Math.round((+n||0)*100)/100;
const okCat=(amb,c)=>{const l=CATS[amb]||CATS.casa;return l.includes(c)?c:(l.find(x=>x.toLowerCase()===String(c||'').toLowerCase())||'Otros')};
function confirmar(txt){return env.confirmar(txt)}
const hecho=t=>{AG.push({role:'acc',content:t});pintaAg()};
function estado(){const ym=hoy().slice(0,7),b=balance('casa'),bb=balance('barco'),cj=conjunta();
  const mv=m=>({id:m.id,fecha:m.fecha,tipo:m.tipo,concepto:m.concepto,importe:+m.importe,ambito:m.ambito,cat:m.cat,pago:m.tipo==='liq'?undefined:quienTxt(m.paga),banco:esBanco(m)||undefined});
  return{hoy:hoy(),yo:nombre(S.me),otro:nombre(otro()),
    saldo_casa:b?`${nombre(b.deb)} debe ${r2(b.imp)} € a ${nombre(b.cre)}`:null,saldo_seopix:bb?`${nombre(bb.deb)} debe ${r2(bb.imp)} € a ${nombre(bb.cre)}`:null,
    cuenta_conjunta:r2(cj.sal),gastado_este_mes:r2(gastoMes(ym)),mi_parte_este_mes:r2(miParte(ym)),
    compra:S.compra.map(c=>({id:c.id,cosa:c.t,comprado:!!c.hecho})),
    tareas:S.tareas.map(t=>{const e=estadoTarea(t);return{id:t.id,nombre:t.nombre,zona:t.zona,cada_dias:+t.cada,le_toca:quienTxt(turnoDe(t)),vence:e.due,dias:e.d}}),
    fijos:S.fijos.map(f=>({id:f.id,concepto:f.concepto,importe:+f.importe,ambito:f.ambito,cat:f.cat,cada_meses:+f.frec,dia:+f.dia,mes:+f.mes})),
    metas:S.metas.map(m=>({id:m.id,nombre:m.nombre,objetivo:+m.objetivo,ahorrado:r2(ahorrado(m.id)),fecha:m.fecha||null})),
    limites:S.partidas.map(x=>({id:x.id,ambito:x.ambito,cat:x.cat,limite:+x.limite,gastado:r2(gastoCat(ym,x.ambito,x.cat))})),
    previstos:S.puntuales.filter(x=>!x.hecho).map(x=>({id:x.id,concepto:x.concepto,importe:+x.importe,fecha:x.fecha,tipo:x.tipo,ambito:x.ambito})),
    ultimos_movimientos:[...S.movs].sort((a,b)=>a.fecha<b.fecha?1:-1).slice(0,40).map(mv),
    mis_apuntes_privados:[...S.mios].sort((a,b)=>a.fecha<b.fecha?1:-1).slice(0,15).map(mv),
    categorias:CATS}}
const mov=id=>S.movs.find(m=>m.id===id)||S.mios.find(m=>m.id===id);
const T=[
 ['ver_estado','Lee todo lo que hay en la app ahora: saldos, cuenta conjunta, compra, tareas, fijos, metas, límites, previstos, últimos movimientos y categorías. Llámala antes de cambiar o borrar algo para saber los id.',{},()=>estado()],
 ['compra_anadir','Añade cosas a la lista de la compra.',{cosas:{type:'array',items:{type:'string'}}},async({cosas})=>{const r=[];for(const c of cosas||[]){await addCompra(c);r.push(c)}hecho('Añadido a la compra: '+r.join(', '));return{ok:true,anadido:r}}],
 ['compra_marcar','Marca cosas de la lista como compradas, las devuelve a pendientes o las quita de la lista. Usa los id de ver_estado.',{ids:{type:'array',items:{type:'string'}},accion:{type:'string',enum:['comprado','pendiente','quitar']}},async({ids,accion})=>{const n=[];
   for(const id of ids||[]){const c=S.compra.find(k=>k.id===id);if(!c)continue;if(accion==='quitar')await del('compra/'+id);else await put('compra/'+id,{...c,hecho:accion==='comprado'});n.push(c.t)}
   hecho((accion==='quitar'?'Quitado de la compra: ':accion==='comprado'?'Comprado: ':'Otra vez pendiente: ')+n.join(', '));return{ok:true,cosas:n}}],
 ['apunte_nuevo','Apunta un gasto, un ingreso o una aportación a la cuenta conjunta (tipo aporte). ambito: casa o seopix (a medias) o personal (solo mío, privado). pago: yo, otro o conjunta. parte_mia: % del gasto que me toca (50 por defecto). fecha AAAA-MM-DD, hoy si no se dice.',
   {tipo:{type:'string',enum:['gasto','ingreso','aporte']},importe:{type:'number'},concepto:{type:'string'},fecha:{type:'string'},ambito:{type:'string',enum:['casa','seopix','personal']},cat:{type:'string'},pago:{type:'string',enum:['yo','otro','conjunta']},parte_mia:{type:'number'}},
   async a=>{const amb=a.ambito==='seopix'?'barco':(a.ambito||'casa'),id=nid(),tipo=a.tipo||'gasto';if(!(a.importe>0))throw new Error('Falta el importe');
     const o={id,tipo,importe:r2(a.importe),fecha:/^\d{4}-\d{2}-\d{2}$/.test(a.fecha||'')?a.fecha:hoy(),concepto:String(a.concepto||'').slice(0,80)||'Gasto',ambito:amb,cat:okCat(amb,a.cat),nota:'Apuntado con el asistente',creadoPor:S.me,ts:Date.now()};
     if(amb!=='personal'){o.paga=quienId(a.pago||'yo');const[pa]=mem();const pm=a.parte_mia??50;o.parte=S.me===pa?pm:100-pm}
     if(tipo==='aporte'){o.ambito='casa';o.paga=CJ;o.cat='Renta';delete o.parte}
     if(!await put(colPath(o)+'/'+id,o))throw new Error('No se ha podido guardar');hecho(`Apuntado: ${o.concepto} ${eur(o.importe)}`);return{ok:true,id}}],
 ['apunte_cambiar','Cambia un apunte existente (por id). Solo los campos que se pasen. Los movimientos del banco no se pueden cambiar.',
   {id:{type:'string'},importe:{type:'number'},concepto:{type:'string'},fecha:{type:'string'},cat:{type:'string'},pago:{type:'string',enum:['yo','otro','conjunta']},parte_mia:{type:'number'}},
   async a=>{const m=mov(a.id);if(!m)throw new Error('No encuentro ese apunte');if(esBanco(m))throw new Error('Es un movimiento del banco: no se puede cambiar');if(m.tipo==='liq')throw new Error('Un pago de saldo no se cambia: se borra');
     const o={...m};if(a.importe>0)o.importe=r2(a.importe);if(a.concepto)o.concepto=a.concepto.slice(0,80);if(/^\d{4}-\d{2}-\d{2}$/.test(a.fecha||''))o.fecha=a.fecha;if(a.cat)o.cat=okCat(o.ambito,a.cat);
     if(a.pago&&o.ambito!=='personal'&&o.tipo!=='aporte')o.paga=quienId(a.pago);if(a.parte_mia!=null&&o.ambito!=='personal'){const[pa]=mem();o.parte=S.me===pa?a.parte_mia:100-a.parte_mia}
     if(o.importe!==+m.importe||o.paga!==m.paga||o.parte!==m.parte)delete o.debe;
     if(!await put(colPath(o)+'/'+o.id,o))throw new Error('No se ha podido guardar');hecho(`Cambiado: ${o.concepto}`);return{ok:true}}],
 ['tarea_hecha','Marca una tarea de casa como hecha hoy (por id).',{id:{type:'string'}},async({id})=>{const x=S.tareas.find(k=>k.id===id);if(!x)throw new Error('No encuentro esa tarea');await put('tareas/'+id,{...x,ultima:hoy(),hechoPor:S.me});hecho('Hecha: '+x.nombre);return{ok:true}}],
 ['tarea_guardar','Crea una tarea de casa o cambia una (con id). zona: Limpieza, Cocina, Ropa, Mantenimiento, Seopix, Jardín o Papeles. cada_dias: frecuencia. quien: turno, yo u otro.',
   {id:{type:'string'},nombre:{type:'string'},zona:{type:'string'},cada_dias:{type:'number'},quien:{type:'string',enum:['turno','yo','otro']}},
   async a=>{const v=S.tareas.find(k=>k.id===a.id);const id=v?.id||nid();const o={...(v||{ultima:''}),id,nombre:a.nombre||v?.nombre,zona:a.zona||v?.zona||'Limpieza',cada:+(a.cada_dias||v?.cada||7),quien:a.quien?quienId(a.quien):(v?.quien||'turno')};
     if(!o.nombre)throw new Error('Falta el nombre');await put('tareas/'+id,o);hecho((v?'Tarea cambiada: ':'Tarea nueva: ')+o.nombre);return{ok:true,id}}],
 ['fijo_guardar','Crea o cambia (con id) un gasto fijo que se repite. ambito casa o seopix. cada_meses: 1, 2, 3, 6 o 12. dia del mes; mes (1-12) en que toca si no es mensual.',
   {id:{type:'string'},concepto:{type:'string'},importe:{type:'number'},ambito:{type:'string',enum:['casa','seopix']},cat:{type:'string'},cada_meses:{type:'number'},dia:{type:'number'},mes:{type:'number'}},
   async a=>{const v=S.fijos.find(k=>k.id===a.id);const id=v?.id||nid();const amb=a.ambito?(a.ambito==='seopix'?'barco':'casa'):(v?.ambito||'casa');
     const o={id,concepto:a.concepto||v?.concepto,importe:+(a.importe??v?.importe),ambito:amb,cat:okCat(amb,a.cat||v?.cat),frec:[1,2,3,6,12].includes(+a.cada_meses)?+a.cada_meses:(v?.frec||1),mes:+(a.mes||v?.mes||new Date().getMonth()+1),dia:Math.min(31,Math.max(1,+(a.dia||v?.dia||1)))};
     if(!o.concepto||!(o.importe>=0))throw new Error('Falta concepto o importe');await put('fijos/'+id,o);hecho((v?'Fijo cambiado: ':'Fijo nuevo: ')+o.concepto);return{ok:true,id}}],
 ['meta_guardar','Crea o cambia (con id) una meta de ahorro. tipo: ahorro, viaje o imprevistos. fecha objetivo AAAA-MM-DD opcional.',
   {id:{type:'string'},nombre:{type:'string'},objetivo:{type:'number'},fecha:{type:'string'},tipo:{type:'string',enum:['ahorro','viaje','imprevistos']}},
   async a=>{const v=S.metas.find(k=>k.id===a.id);const id=v?.id||nid();const o={id,nombre:a.nombre||v?.nombre,objetivo:+(a.objetivo??v?.objetivo),fecha:a.fecha??v?.fecha??'',tipo:a.tipo||v?.tipo||'ahorro',ts:v?.ts||Date.now()};
     if(!o.nombre)throw new Error('Falta el nombre');await put('metas/'+id,o);hecho((v?'Meta cambiada: ':'Meta nueva: ')+o.nombre);return{ok:true,id}}],
 ['apartar','Aparta dinero para una meta (por id). quien: yo, otro o ambos.',{meta_id:{type:'string'},importe:{type:'number'},quien:{type:'string',enum:['yo','otro','ambos']}},
   async a=>{const m=S.metas.find(k=>k.id===a.meta_id);if(!m||!(a.importe>0))throw new Error('Falta la meta o el importe');const id=nid();await put('aportes/'+id,{id,meta:m.id,importe:r2(a.importe),quien:quienId(a.quien||'yo'),fecha:hoy(),ts:Date.now()});hecho(`Apartado ${eur(a.importe)} para ${m.nombre}`);return{ok:true}}],
 ['limite_guardar','Pone o cambia el límite mensual de una categoría. ambito casa o seopix.',{ambito:{type:'string',enum:['casa','seopix']},cat:{type:'string'},limite:{type:'number'}},
   async a=>{const amb=a.ambito==='seopix'?'barco':'casa',cat=okCat(amb,a.cat);const v=S.partidas.find(x=>x.ambito===amb&&x.cat===cat);const id=v?.id||nid();await put('partidas/'+id,{id,ambito:amb,cat,limite:+a.limite});hecho(`Límite de ${cat}: ${eur0(a.limite)}`);return{ok:true}}],
 ['previsto_guardar','Crea o cambia (con id) un gasto previsto (viaje, gasto puntual o imprevisto) con su fecha. ambito casa o seopix.',
   {id:{type:'string'},concepto:{type:'string'},importe:{type:'number'},fecha:{type:'string'},tipo:{type:'string',enum:['viaje','puntual','imprevisto']},ambito:{type:'string',enum:['casa','seopix']},hecho:{type:'boolean'}},
   async a=>{const v=S.puntuales.find(k=>k.id===a.id);const id=v?.id||nid();const o={id,concepto:a.concepto||v?.concepto,importe:+(a.importe??v?.importe),fecha:a.fecha||v?.fecha||hoy(),tipo:a.tipo||v?.tipo||'puntual',ambito:a.ambito?(a.ambito==='seopix'?'barco':'casa'):(v?.ambito||'casa'),hecho:a.hecho??false,ts:v?.ts||Date.now()};
     if(!o.concepto)throw new Error('Falta el concepto');await put('puntuales/'+id,o);hecho((v?'Previsto cambiado: ':'Previsto nuevo: ')+o.concepto);return{ok:true,id}}],
 ['borrar','Borra algo por id: un apunte (movs), una tarea, un fijo, una meta, un límite, un previsto o una cosa de la compra. Pide confirmación en pantalla. Los movimientos del banco no se pueden borrar.',
   {tipo:{type:'string',enum:['apunte','tarea','fijo','meta','limite','previsto','compra']},id:{type:'string'}},
   async({tipo,id})=>{const C={tarea:['tareas','tareas','nombre'],fijo:['fijos','fijos','concepto'],meta:['metas','metas','nombre'],limite:['partidas','partidas','cat'],previsto:['puntuales','puntuales','concepto'],compra:['compra','compra','t']};
     let path,txt;if(tipo==='apunte'){const m=mov(id);if(!m)throw new Error('No encuentro ese apunte');if(esBanco(m))throw new Error('Es un movimiento del banco: no se puede borrar');path=colPath(m)+'/'+id;txt=`${m.concepto||'Pago de saldo'} (${eur(m.importe)}, ${fmtDc(m.fecha)})`}
     else{const c=C[tipo];const x=c&&S[c[1]].find(k=>k.id===id);if(!x)throw new Error('No lo encuentro');path=c[0]+'/'+id;txt=x[c[2]]}
     if(!await confirmar(`¿Borrar ${txt}?`))return{ok:false,motivo:'El usuario ha dicho que no'};if(!await del(path))throw new Error('No se ha podido borrar');hecho('Borrado: '+txt);return{ok:true}}],
 ['saldar','Apunta que se ha saldado la deuda entre los dos (casa o seopix). Pide confirmación en pantalla.',{ambito:{type:'string',enum:['casa','seopix']}},
   async({ambito})=>{const amb=ambito==='seopix'?'barco':'casa',b=balance(amb);if(!b||b.imp<0.01)return{ok:false,motivo:'No hay nada que saldar'};
     if(!await confirmar(`¿Apuntar que ${nombre(b.deb)} ha pagado ${eur(b.imp)} a ${nombre(b.cre)}?`))return{ok:false,motivo:'El usuario ha dicho que no'};const id=nid();
     await put('movs/'+id,{id,tipo:'liq',ambito:amb,de:b.deb,a:b.cre,importe:b.imp,fecha:hoy(),concepto:'Saldo',creadoPor:S.me,ts:Date.now()});hecho('Saldado');return{ok:true}}],
 ['abrir','Abre una pestaña de la app.',{pestana:{type:'string',enum:['inicio','gastos','barco','compra','ahorro','casa']}},({pestana})=>{go(pestana);return{ok:true}}]];
/* ---------- asistente local: entiende frases en la propia app (también lo usa Siri) ---------- */
const F=Object.fromEntries(T.map(([n,,,fn])=>[n,fn]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[¿?¡!.;:"«»]/g,' ').replace(/\s+/g,' ').trim();
const LET='a-z0-9áéíóúüñ';
const RX=x=>new RegExp('(?<!['+LET+'])(?:'+x+')(?!['+LET+'])','g');
const STOPW=new Set('el la los las un una unos unas de del al a en y e o u con para por que mi mis su sus tu tus lo le les ya he ha has hemos han hecho hecha hechos hechas esta este esto hoy tarea tareas como marca marcar nos me te se mas muy toca todo toda'.split(' '));
const SINON={aseo:'bano',aseos:'bano',wc:'bano',servicio:'bano',servicios:'bano',banos:'bano',piso:'suelo',pisos:'suelo',suelos:'suelo',colada:'ropa',lavadora:'ropa',lavavajillas:'plato',vajilla:'plato',aspiradora:'aspirar',sabanas:'cama',bolsa:'basura',contenedor:'basura',super:'supermercado'};
const raiz=w=>{w=SINON[w]||w;if(w.length<4)return w;let r=w.replace(/(aron|ieron|ando|iendo|ados|adas|idos|idas|ado|ada|ido|ida|amos|emos|imos|ar|er|ir|as|es|os|e|o|a|s)$/,'');r=r.replace(/qu$/,'c').replace(/gu$/,'g');return(r.length>=3?r:w).slice(0,6)};
const pals=s=>nz(s).split(' ').filter(w=>w.length>1&&!STOPW.has(w)).map(raiz).filter(w=>w.length>1);
function parecido(txt,lista,campo){const q=pals(txt);let best=null,bs=0;for(const x of lista){const p=pals(typeof campo==='function'?campo(x):x[campo]);if(!p.length)continue;const n=p.filter(w=>q.includes(w)).length;const sc=n/p.length+n*0.01;if(n&&sc>bs){bs=sc;best=x}}return best}
const trocea=s=>String(s).split(/\s*(?:,|\s\by\b\s|\s\be\b\s|\+)\s*/i).map(x=>x.trim().replace(/^(?:un|una|unos|unas|el|la|los|las|de|del|algo de|un poco de|mas)\s+/i,'').replace(/[.!?¡¿]+$/,'').trim()).filter(x=>x&&!/^(?:y|e|tambien|ademas)$/i.test(x));
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
/* números dichos con palabras: «cuarenta y dos euros» → «42 euros» */
const NUM1={cero:0,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintiun:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100,ciento:100,doscientos:200,doscientas:200,trescientos:300,trescientas:300,cuatrocientos:400,cuatrocientas:400,quinientos:500,quinientas:500,seiscientos:600,seiscientas:600,setecientos:700,setecientas:700,ochocientos:800,ochocientas:800,novecientos:900,novecientas:900,mil:1000};
function numerales(t){const w=String(t).split(/(\s+)/),out=[];let i=0;
  const sig=j=>{let k=j+1;while(k<w.length&&/^\s*$/.test(w[k]))k++;return k};
  while(i<w.length){const k=nz(w[i]);const uno=/^(un|uno|una)$/.test(k)&&/^(euro|euros|€)$/.test(nz(w[sig(i)]||''));
    if(k in NUM1||uno){let tot=0,cur=0,j=i,last=i;
      while(j<w.length){if(/^\s*$/.test(w[j])){j++;continue}const kk=nz(w[j]);
        if(kk in NUM1){const v=NUM1[kk];if(v===1000){tot+=(cur||1)*1000;cur=0}else cur+=v;last=j;j++}
        else if(/^(un|uno|una)$/.test(kk)&&j===i){cur+=1;last=j;j++}
        else if(kk==='y'&&cur>=20&&cur<100&&cur%10===0&&NUM1[nz(w[sig(j)]||'')]<10){j=sig(j)}
        else break}
      out.push(String(tot+cur));i=last+1}
    else{out.push(w[i]);i++}}
  return out.join('')}
function importeDe(t){const s=String(t);let m;
  if(m=s.match(/(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?\b|eur\b|pavos\b)(?:\s*(?:con\s+)?(\d{1,2})(?!\d)(?:\s*(?:centimos?|cts)\b)?)?/i)){const a=/\.\d{3}/.test(m[1])&&!/,/.test(m[1])?m[1].replace(/\./g,''):m[1].replace(',','.');return+(m[2]&&!/[.,]/.test(a)?a+'.'+m[2].padStart(2,'0'):a)}
  if(m=s.match(/(\d+)\s+con\s+(\d{1,2})(?!\d)/i))return+(m[1]+'.'+m[2].padStart(2,'0'));
  if(m=s.match(/(\d+[.,]\d{1,2})(?!\d)/))return+m[1].replace(',','.');
  if(m=s.match(/(?<![\d\/.-])(\d+)(?![\d\/]|\s*(?:de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|dias?|semanas?|meses?|años?|anos?|veces|%|por ?ciento))/i))return+m[1];
  return null}
/* fechas */
function fechaDe(n){if(/\banteayer\b/.test(n))return addDays(hoy(),-2);if(/\bayer\b/.test(n))return addDays(hoy(),-1);
  let m=n.match(/\bhace (\d+) dias?\b/);if(m)return addDays(hoy(),-(+m[1]));if(/\bhace una semana\b/.test(n))return addDays(hoy(),-7);
  m=n.match(/\bel (?:dia )?(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?\b/);if(m){const y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):hoy().slice(0,4);return`${y}-${pad(+m[2])}-${pad(+m[1])}`}
  m=n.match(/\b(?:el )?(?:dia )?(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/);if(m){const mm=MESES.indexOf(m[2])+1;const y=+hoy().slice(0,4);const f=`${y}-${pad(mm)}-${pad(+m[1])}`;return f>hoy()?`${y-1}-${pad(mm)}-${pad(+m[1])}`:f}
  m=n.match(/\b(?:el )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)( pasado)?\b/);if(m){const d=DIAS.indexOf(m[1]),h=parseD(hoy()).getDay();let back=(h-d+7)%7;if(m[2]&&back===0)back=7;return addDays(hoy(),-back)}
  m=n.match(/\bel (?:dia )?(\d{1,2})\b(?!\s*(?:€|eur|euros|con|,|\.\d|de))/);if(m){let f=hoy().slice(0,8)+pad(+m[1]);if(f>hoy())f=addDays(f.slice(0,8)+'01',-1).slice(0,8)+pad(+m[1]);return f}
  return hoy()}
function fechaFutura(n){const y=+hoy().slice(0,4);let m=n.match(/\b(?:el )?(?:dia )?(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?\b/);
  if(m){const mm=MESES.indexOf(m[2])+1;let f=`${m[3]||y}-${pad(mm)}-${pad(+m[1])}`;if(!m[3]&&f<hoy())f=`${y+1}-${pad(mm)}-${pad(+m[1])}`;return f}
  m=n.match(/\b(?:en|para|de) (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?\b/);if(m){const mm=MESES.indexOf(m[1])+1;let f=`${m[2]||y}-${pad(mm)}-01`;if(!m[2]&&f.slice(0,7)<hoy().slice(0,7))f=`${y+1}-${pad(mm)}-01`;return f}
  if(/\b(el mes que viene|el proximo mes|el mes proximo)\b/.test(n))return ymAdd(hoy().slice(0,7),1)+'-01';
  m=n.match(/\bdentro de (\d+) (dias?|semanas?|meses?)\b/);if(m){const k=+m[1];return /mes/.test(m[2])?ymAdd(hoy().slice(0,7),k)+'-01':addDays(hoy(),/semana/.test(m[2])?k*7:k)}
  if(/\b(el ano que viene|el proximo ano)\b/.test(n))return(y+1)+'-01-01';
  if(/\bmanana\b/.test(n)&&!/\besta manana\b/.test(n))return addDays(hoy(),1);
  return null}
function periodoDe(n){const ym=hoy().slice(0,7),y=ym.slice(0,4);
  if(/\b(el )?mes pasado\b|\bel mes anterior\b/.test(n)){const p=ymAdd(ym,-1);return{pref:p,txt:'en '+ymName(p)}}
  if(/\b(este ano|en el ano|en todo el ano|este año|al ano|en lo que va de ano)\b/.test(n))return{pref:y,txt:'en '+y};
  const m=n.match(/\b(?:en|de) (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/);if(m){let p=y+'-'+pad(MESES.indexOf(m[1])+1);if(p>ym)p=(+y-1)+p.slice(4);return{pref:p,txt:'en '+ymName(p)}}
  return{pref:ym,txt:'este mes'}}
const otroN=()=>nz(nombre(otro()));
const nomQ=id=>id===S.me?'tú':nombre(id);
const aQuien=id=>id===S.me?'te toca a ti':'le toca a '+nombre(id);
const tareasTxt=()=>S.tareas.length?' Tareas: '+lista(S.tareas.map(x=>x.nombre))+'.':'';
const hayOtro=n=>{const o=otroN();return!!o&&new RegExp('\\b'+o+'\\b').test(n)};
/* categorías */
const KWC=[[/\b(luz|electricidad|endesa|iberdrola|naturgy)\b/,'Luz'],[/\b(agua|viaqua|augas)\b/,'Agua'],[/\b(gas|butano|bombona)\b/,'Gas'],[/\b(internet|movil|telefono|fibra|tarifa)\b/,'Internet y móvil'],[/\bcomunidad\b/,'Comunidad'],[/\bseguro/,'Seguros'],[/\b(ibi|impuesto|contribucion|basuras)\b/,'IBI e impuestos'],
  [/\b(limpieza|detergente|lejia|fregona|suavizante|friegasuelos|lavavajillas)\b/,'Hogar y limpieza'],[/\b(mueble|muebles|arreglo|fontanero|electricista|ferreteria|bombilla|pintura|reparacion|ikea|leroy|brico)/,'Muebles y arreglos'],
  [/\b(cena|cenar|comida|comer fuera|restaurante|cafe|cafes|desayuno|bar|pizza|hamburguesa|burger|tapas|vermu|copas|cerveza|helado|sushi|kebab|glovo|telepizza)\b/,'Restaurantes'],
  [/\b(viaje|hotel|cine|concierto|vuelo|avion|entradas?|teatro|vacaciones|excursion|museo|netflix|spotify|hbo|airbnb|booking)\b/,'Ocio y viajes'],
  [/\b(gasolina|diesel|gasoil|parking|aparcamiento|peaje|autopista|taxi|tren|bus|autobus|itv|taller|coche|ruedas|neumaticos)\b/,'Transporte'],[/\b(farmacia|medico|dentista|medicinas?|optica|gafas|clinica|analisis)\b/,'Salud'],
  [/\b(perro|gato|veterinario|pienso|mascota|arena)\b/,'Mascotas'],[/\b(regalo|regalos|cumple|cumpleanos|boda|bautizo)\b/,'Regalos'],[/\b(alquiler|hipoteca)\b/,'Hipoteca / alquiler'],
  [/\b(compra|super|supermercado|mercadona|froiz|gadis|lidl|aldi|carrefour|eroski|dia|alcampo|fruta|fruteria|carne|carniceria|pescado|pescaderia|pan|panaderia|leche|huevos)\b/,'Supermercado']];
const KWB=[[/gasoil|gasolina|combustible|diesel|repostar|repostaje/,'Combustible'],[/amarre|puerto|pantalan|albatros/,'Amarre'],[/varada|pintura|antifouling|patente/,'Varada y pintura'],[/seguro/,'Seguro'],[/tasa|papel|licencia|capitania|matricula|itb|inspeccion/,'Tasas y papeles'],[/limpi/,'Limpieza'],[/cabo|defensa|chaleco|ancla|equip|electronic|gps|navionics|bateria|helice|sonda/,'Equipamiento'],[/motor|aceite|filtro|reparac|taller|mecanic|revision|mantenim/,'Mantenimiento']];
const KWP=[[/ropa|zapat|camis|pantal|chaqueta|vestido/,'Ropa'],[/comida|cena|restaur|\bbar\b|cafe|desayuno/,'Comidas fuera'],[/gimnas|deporte|padel|futbol|piscina/,'Deporte'],[/regalo/,'Regalos'],[/peluquer|farmacia|crema|medic|dentista/,'Salud y belleza'],[/gasolina|taxi|\bbus\b|tren|parking/,'Transporte'],[/nomina|sueldo/,'Nómina'],[/cine|concierto|entrada|libro|juego/,'Ocio'],[/capricho/,'Caprichos']];
const catDe=(amb,concepto,n)=>{if(amb==='casa'){const c=catBanco(concepto);if(c!=='Otros')return c;const k=nz(concepto);for(const[re,v]of KWC)if(re.test(k))return v;for(const[re,v]of KW)if(re.test(k))return v;for(const[re,v]of KWC)if(re.test(n))return v;return'Otros'}
  const k=nz(concepto);for(const[re,v]of(amb==='barco'?KWB:KWP))if(re.test(k))return v;for(const[re,v]of(amb==='barco'?KWB:KWP))if(re.test(n))return v;return'Otros'};
function catEnTexto(n,amb){const l=amb?[amb]:['casa','barco'];for(const a of l){const x=parecido(n,CATS[a].filter(c=>c!=='Otros').map(c=>({c})),'c');if(x)return{amb:a,cat:x.c}}
  if(!amb||amb==='casa')for(const[re,v]of KWC)if(re.test(n))return{amb:'casa',cat:v};if(!amb||amb==='barco')for(const[re,v]of KWB)if(re.test(n))return{amb:'barco',cat:v};return null}
const ambDe=n=>/\b(barco|seopix|lancha|pantalan)\b/.test(n)?'barco':null;
/* concepto de un apunte: lo que queda al quitar verbos, importe, fechas y personas */
function conceptoDe(t){let s=' '+String(t).toLowerCase()+' ';const on=nombre(otro()).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'');
  const quita=[/(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?|eur|pavos)?(?:\s*(?:con\s*)?\d{1,2}(?!\d)(?:\s*(?:centimos?|cts))?)?/g,
  RX('ap[uú]nta(?:me|lo|la)?|apuntar|anota(?:me|r)?|a[ñn]ade|a[ñn]ádeme|registra|pon(?:me)?|mete|crea|nuevo|nueva'),
  RX('(?:me|nos|te|se)\\s+(?:he|hemos|ha|han)\\s+gastado|(?:me|nos)\\s+gast[eé]|(?:he|hemos|ha|han|has)\\s+(?:gastado|pagado|cobrado|ingresado|metido|puesto|comprado|transferido)'),
  RX('me\\s+(?:han\\s+)?(?:devuelto|devolvieron|pagado|ingresado)|me\\s+devolvi[oó]|nos\\s+(?:han\\s+)?devuelto'),
  RX('gast[eé]|gast[oó]|gastamos|pagu[eé]|pag[oó]|pagamos|cobr[eé]|cobr[oó]|ingres[eé]|met[ií]|puse|compr[eé]|compramos|transfer[ií]|pago|gasto|ingreso|aporte|aportaci[oó]n|devoluci[oó]n|reembolso|un gasto|un ingreso'),
  RX('lo|la|los|las|yo|t[uú]|ella|él|hoy|ayer|anteayer|euros?|eur|esta ma[ñn]ana|esta tarde|esta noche|anoche'),/el (?:d[ií]a )?\d{1,2}(?:[\/-]\d{1,2}(?:[\/-]\d{2,4})?| de [a-z]+)?/g,
  RX('(?:el )?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)(?: pasado)?'),/hace \d+ d[ií]as?|hace una semana/g,
  RX('(?:del|de la|en el|en la|para el|para la|con la|de|para|en)\\s+(?:barco|seopix|casa|cuenta conjunta|conjunta|cuenta com[uú]n|tarjeta conjunta|tarjeta)'),
  RX('todo (?:es )?(?:para|de) \\S+|con (?:mi|la|su) tarjeta|en efectivo|con bizum|por bizum|barco|seopix|conjunta|a medias|entre los dos|entre ambos|a partes iguales|personal|privado|solo para m[ií]|para m[ií] solo|todo m[ií]o|todo para m[ií]|todo suyo|todo para ella|todo para él'),
  ...(on?[RX(on)]:[]),/€/g];
  for(const re of quita)s=s.replace(re,' ');s=s.replace(/\s*[,;:]\s*/g,' ').replace(/\s+/g,' ').trim();
  const art=/^(?:(?:de|del|en|por|un|una|el|la|los|las|que|y|con|para|a|al)\s+)+/i,fin=/(?:\s+(?:de|del|en|por|y|que|con|para|el|la|a|al))+$/i;
  s=s.replace(art,'').replace(fin,'').trim();return s?s[0].toUpperCase()+s.slice(1,80):''}
const AMB={casa:'de casa',barco:'del Seopix',personal:'personal (solo tuyo)'};
async function apunteLocal(t,n,imp){const amb=ambDe(n)||(/\b(personal|privado|solo para mi|para mi solo|apartado privado|mio solo)\b/.test(n)&&!hayOtro(n)?'personal':'casa');
  let tipo='gasto';const aConj=/conjunta|cuenta comun|cuenta de los dos/.test(n);
  if(aConj&&/\b(meto|meti|metido|metemos|ingreso|ingrese|ingresado|ingresamos|aporto|aporte|aportado|pongo|puse|puesto|transfiero|transferi|transferido|transferencia|renta|paso|pase|pasado)\b/.test(n)&&!/\b(pague|pagado|pagamos|compre|gaste|gastado)\b/.test(n))tipo='aporte';
  else if(/\b(renta)\b/.test(n)&&/\b(ingrese|meti|transferi|pase|he (?:ingresado|metido|transferido|pasado))\b/.test(n))tipo='aporte';
  else if(/\b(cobre|cobrado|cobro|cobramos|ingreso de|devolucion|reembolso|me han (?:pagado|devuelto|ingresado)|nos han (?:pagado|devuelto|ingresado)|me devolvieron|me devolvio|nos devolvieron|abono)\b/.test(n))tipo='ingreso';
  let pago='yo';
  if(aConj&&tipo!=='aporte')pago='conjunta';
  else if((hayOtro(n)||/\b(ella|el) (?:lo )?(?:ha )?pag/.test(n)||/\blo pago (?:ella|el)\b/.test(n))&&/pag|compr|gast|cobr|puso|invit/.test(n)&&!/\b(pague|he pagado|pago yo|lo pague|yo pague|compre|gaste)\b/.test(n))pago='otro';
  let parte=null;if(/\b(todo|entero|entera) (?:es )?(?:mio|para mi)\b|\bsolo (?:es )?mio\b/.test(n))parte=100;else if(/\b(todo|entero|entera) (?:es )?(?:suyo|suya|para ella|para el|de ella)\b/.test(n)||(otroN()&&new RegExp('\\b(?:todo|entero) (?:es )?(?:para|de) '+otroN()+'\\b').test(n)))parte=0;
  const fecha=fechaDe(n);let concepto=conceptoDe(t);if(tipo==='aporte')concepto=/renta/.test(n)?'Renta '+MESES[+fecha.slice(5,7)-1]:'Aportación a la conjunta';if(!concepto)concepto=tipo==='ingreso'?'Ingreso':'Gasto';
  const cat=tipo==='aporte'?'Renta':okCat(amb,catDe(amb,concepto,n));
  const quien=amb==='personal'||tipo==='aporte'?'':pago==='conjunta'?', con la cuenta conjunta':pago==='otro'?(tipo==='ingreso'?`, lo cobró ${nombre(otro())}`:`, lo pagó ${nombre(otro())}`):(tipo==='ingreso'?', lo cobraste tú':', lo pagaste tú');
  const rep=amb==='personal'||tipo==='aporte'?'':parte===100?', todo tuyo':parte===0?`, todo de ${nombre(otro())}`:', a medias';
  const txt=tipo==='aporte'?`¿Apuntar que has metido ${eur(imp)} en la cuenta conjunta (${fmtDc(fecha)})?`:`¿Apuntar ${tipo==='ingreso'?'un ingreso':'un gasto'} ${AMB[amb]}: «${concepto}», ${eur(imp)}, ${fmtDc(fecha)}${quien}${rep}? Categoría: ${cat}.`;
  if(!await confirmar(txt))return'Vale, no lo apunto. Puedes decírmelo de otra forma o apuntarlo con «+».';
  const a={tipo,importe:imp,concepto,fecha,ambito:amb==='barco'?'seopix':amb,cat,pago};if(parte!=null)a.parte_mia=parte;
  await F.apunte_nuevo(a);return'Apuntado.'}
/* frecuencia de tareas y fijos */
function cadaDias(n){let m=n.match(/\bcada (\d+) (dias?|semanas?|meses?)\b/);if(m)return(+m[1])*(/semana/.test(m[2])?7:/mes/.test(m[2])?30:1);
  if(/\b(todos los dias|cada dia|diari[ao]|a diario)\b/.test(n))return 1;if(/\b(cada semana|semanal|todas las semanas|una vez a la semana)\b/.test(n))return 7;
  if(/\b(cada quince dias|quincenal|cada dos semanas)\b/.test(n))return 14;if(/\b(cada mes|mensual|todos los meses|una vez al mes)\b/.test(n))return 30;return null}
function cadaMeses(n){let m=n.match(/\bcada (\d+) meses\b/);if(m&&[1,2,3,6,12].includes(+m[1]))return+m[1];
  if(/\b(bimestral|cada dos meses)\b/.test(n))return 2;if(/\b(trimestral|cada tres meses|al trimestre|por trimestre)\b/.test(n))return 3;if(/\b(semestral|cada seis meses|cada medio ano)\b/.test(n))return 6;
  if(/\b(anual|al ano|cada ano|una vez al ano|por ano)\b/.test(n))return 12;if(/\b(al mes|cada mes|mensual|todos los meses|por mes)\b/.test(n))return 1;return null}
const zonaDe=n=>/cocin|plato|nevera|horno|fregadero/.test(n)?'Cocina':/ropa|colada|plancha|tender|sabana|toalla/.test(n)?'Ropa':/jardin|planta|regar|cesped|huerto/.test(n)?'Jardín':/barco|seopix/.test(n)?'Seopix':/papel|factura|banco|seguro|declaracion|impuesto/.test(n)?'Papeles':/arregl|bombilla|caldera|filtro|reparar|revisar/.test(n)?'Mantenimiento':'Limpieza';
const TABSAG=[[/inicio|resumen|principal/,'inicio'],[/gasto|apunte|movimiento|cuenta/,'gastos'],[/barco|seopix/,'barco'],[/compra/,'compra'],[/ahorro|meta|presupuesto|limite/,'ahorro'],[/casa|tarea/,'casa']];
const AYUDA='No lo he entendido. Prueba con frases como: «añade leche y huevos», «he comprado el pan», «apunta 42 € de Mercadona», «apunta 30 € de gasolina del barco», «he limpiado los baños», «¿cuánto llevamos este mes?», «¿quién debe?», «¿cuánto queda para supermercado?» o «aparta 50 € para el viaje».';
const QUE_PUEDO='Puedo: añadir o tachar cosas de la compra («añade leche», «ya tengo el pan»); apuntar gastos e ingresos («apunta 42 € de Mercadona», «María pagó 30 de gasolina del barco», «he metido 500 en la conjunta»); marcar o crear tareas («he limpiado los baños», «nueva tarea regar las plantas cada 3 días»); crear fijos, metas, límites y previstos; y contestarte cuánto lleváis, quién debe, qué toca o qué falta.';
const esPregunta=n=>/^(cuanto|cuanta|cuantos|cuantas|quien|que|cual|cuales|cuando|como|donde|hay|tenemos|queda|quedan|dime|sabes)\b/.test(n);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
/* preguntas: no cambian nada */
function contestar(n){const ym=hoy().slice(0,7);
  if(/^(ayuda|que (puedo|se puede|te puedo) (decir|hacer|pedir)|que sabes hacer|como funciona|que haces)/.test(n))return QUE_PUEDO;
  if(/\bcuanto\b.*\b(le |te |me )?deb|\bquien debe\b|\bquien le debe\b|\bdeuda\b|\bsaldo\b(?! de la conjunta)|como (?:estamos|vamos|andamos) de cuentas|\blas cuentas\b|estamos en paz/.test(n)&&!/conjunta|cuenta comun/.test(n)){
    const b=balance('casa'),bb=balance('barco');const f=(x,l)=>!x||x.imp<0.01?`${l}: estáis en paz.`:x.cre===S.me?`${l}: ${nombre(x.deb)} te debe ${eur(x.imp)}.`:x.deb===S.me?`${l}: tú debes ${eur(x.imp)} a ${nombre(x.cre)}.`:`${l}: ${nombre(x.deb)} debe ${eur(x.imp)} a ${nombre(x.cre)}.`;
    const a=ambDe(n);return a==='barco'?f(bb,'Seopix'):/\bcasa\b/.test(n)?f(b,'Casa'):f(b,'Casa')+' '+f(bb,'Seopix')}
  if(/conjunta|cuenta comun/.test(n)&&/\b(cuanto|hay|queda|saldo|tenemos|como esta|como va)\b/.test(n)){const c=conjunta();return`En la cuenta conjunta hay ${eur(c.sal)}; este mes se han gastado de ella ${eur(c.mes)}.`}
  if(/\b(que|lo que) (?:nos |me )?(?:falta|hay|queda|tenemos|hay que comprar)\b.*\bcompra|\blista de la compra\b|\bque hay que comprar\b|\bque (?:nos )?falta (?:por )?comprar\b|^(?:la )?compra$/.test(n)){const p=S.compra.filter(c=>!c.hecho);return p.length?`En la compra (${p.length}): ${lista(p.map(c=>c.t))}.`:'La lista de la compra está vacía.'}
  if(/\b(?:hay|tenemos|falta|queda)\b.*\b(?:en la (?:lista|compra))\b/.test(n)||/\besta (?:apuntad[oa]|en la lista)\b/.test(n)){const x=parecido(n.replace(/\b(hay|tenemos|falta|queda|lista|compra|apuntad[oa])\b/g,''),S.compra.filter(c=>!c.hecho),'t');return x?`Sí, «${x.t}» está en la compra.`:'No, eso no está en la compra.'}
  if(/\b(limite|presupuesto|nos queda|me queda|queda para|queda de|quedan para|podemos gastar|puedo gastar)\b/.test(n)&&/\b(cuanto|como|que|queda|quedan)\b/.test(n)){const amb=ambDe(n);const c=catEnTexto(n.replace(/\b(limite|presupuesto)\b/g,''),amb);
    const lis=S.partidas.filter(x=>!c||(x.ambito===c.amb&&x.cat===c.cat));if(!lis.length)return c?`No hay límite puesto para ${c.cat}. Puedes decir «pon un límite de 300 € para ${c.cat.toLowerCase()}».`:'No hay límites puestos.';
    return lis.map(x=>{const g=gastoCat(ym,x.ambito,x.cat),q=+x.limite-g;return q>=0?`${x.cat}: quedan ${eur(q)} de ${eur0(x.limite)}`:`${x.cat}: os habéis pasado ${eur(-q)} (límite ${eur0(x.limite)})`}).join('; ')+'.'}
  if(/\ben que\b.*\b(gast\w*|se va|se nos va)\b|\bdonde se (?:nos )?va el dinero\b|\bque es lo que mas\b/.test(n)){const per=periodoDe(n);const top=porCat(shared().filter(m=>m.fecha?.startsWith(per.pref))).slice(0,3);return top.length?`Lo que más ${per.txt}: ${top.map(([c,v])=>`${c} ${eur0(v)}`).join(', ')}.`:`No hay gastos ${per.txt}.`}
  if(/\b(cuanto|que)\b.*\b(llevamos|lleva|gast|gastamos|gastado|va|vamos|se ha ido|hemos|nos hemos|he|ha)\b|\bgasto (?:del|de este|de) mes\b|\bcuanto (?:es|son|sale|salen) (?:el|los) gastos?\b/.test(n)&&!/\b(ahorr|meta|falta para|hucha)/.test(n)){
    const per=periodoDe(n),amb=ambDe(n)||(/\bcasa\b/.test(n)?'casa':null),c=catEnTexto(n.replace(/\b(mes|ano|gasto|gastos|gastado|llevamos|casa|barco|seopix|pasado)\b/g,''),amb);
    const yo=/\b(he gastado yo|mi parte|me toca|yo he gastado|llevo yo|he gastado|me he gastado)\b/.test(n)&&!c;
    if(yo&&per.pref.length===7)return`Tu parte ${per.txt}: ${eur(miParte(per.pref))}.`;
    const l=S.movs.filter(m=>!noG(m)&&m.fecha?.startsWith(per.pref)&&(c?m.ambito===c.amb&&m.cat===c.cat:amb?m.ambito===amb:true));const tot=l.reduce((s,m)=>s+(+m.importe||0)*signo(m),0);
    if(c)return`En ${c.cat}${c.amb==='barco'?' (Seopix)':''} ${per.txt}: ${eur(tot)} en ${l.length} ${l.length===1?'apunte':'apuntes'}.`;
    if(amb)return`${per.txt[0].toUpperCase()+per.txt.slice(1)}, ${amb==='barco'?'en el Seopix':'en casa'}: ${eur(tot)}.`;
    const cs=l.filter(m=>m.ambito==='casa').reduce((s,m)=>s+(+m.importe||0)*signo(m),0),bs=l.filter(m=>m.ambito==='barco').reduce((s,m)=>s+(+m.importe||0)*signo(m),0);
    return`${per.txt[0].toUpperCase()+per.txt.slice(1)} lleváis ${eur(tot)} entre los dos (casa ${eur(cs)}, Seopix ${eur(bs)})${per.pref.length===7?`. Tu parte: ${eur(miParte(per.pref))}`:''}.`}
  if(/\b(ultimo|ultimos) (gasto|gastos|apunte|apuntes|movimiento|movimientos)\b|\blo ultimo que (?:hemos |he )?apuntado\b/.test(n)){const l=[...S.movs].filter(m=>m.tipo!=='liq').sort((a,b)=>(b.fecha+(b.ts||0))>(a.fecha+(a.ts||0))?1:-1).slice(0,/ultimos/.test(n)?3:1);
    return l.length?'Último: '+l.map(m=>`${m.concepto} ${eur(m.importe)} (${fmtDc(m.fecha)}, ${m.paga===CJ?'conjunta':nomQ(m.paga)})`).join('; ')+'.':'No hay apuntes.'}
  if(/\b(que|quien)\b.*\b(toca|tocan|hay que hacer|tengo que hacer|tenemos que hacer|pendiente)\b|\btareas\b.*\b(hoy|pendientes|semana)\b|\bque tareas\b|\ba quien le toca\b|\bcuando toca\b|\bcuando (?:fue|se hizo|hicimos|limpiamos|hice)\b/.test(n)&&!/\bpagar|pago|pagos|recibo/.test(n)){
    const x=parecido(n.replace(/\b(toca|tocan|quien|cuando|hacer|hay|pendiente|tareas?|hoy|semana|ultima|vez)\b/g,''),S.tareas,'nombre');
    if(x&&/\b(quien|cuando|ultima vez|fue|hizo|hicimos|hice)\b/.test(n)){const e=estadoTarea(x);const ult=x.ultima?`la última vez fue el ${fmtDc(x.ultima)}${x.hechoPor?' ('+nomQ(x.hechoPor)+')':''}. `:'';return`${x.nombre}: ${ult}Toca ${e.d<0?'desde hace '+(-e.d)+(e.d===-1?' día':' días'):e.d===0?'hoy':e.d===1?'mañana':'en '+e.d+' días'} y ${aQuien(turnoDe(x))}.`}
    if(!x&&/\b(quien|cuando)\b/.test(n)&&pals(n.replace(/\b(toca|tocan|quien|cuando|le|hacer|fue|hizo|hicimos|hice|ultima|vez)\b/g,'')).length)return'No encuentro esa tarea.'+tareasTxt();
    const dias=/\bsemana\b/.test(n)?7:0;let v=S.tareas.map(x=>({x,e:estadoTarea(x)})).filter(o=>o.e.d<=dias).sort((a,b)=>a.e.d-b.e.d);
    if(/\b(me toca|tengo que)\b/.test(n))v=v.filter(o=>turnoDe(o.x)===S.me);
    return v.length?'Toca: '+lista(v.map(o=>`${o.x.nombre} (${nomQ(turnoDe(o.x))})`))+'.':(dias?'No hay tareas esta semana.':'No hay ninguna tarea pendiente hoy.')}
  if(/\b(pagos|recibos|fijos|cargos|domiciliaciones)\b.*\b(vienen|tocan|hay|quedan|proximos|este mes|semana)\b|\bproximos (pagos|recibos|cargos)\b|\bque (?:hay que|tenemos que|toca) pagar\b|\bcuando (?:se )?paga\b|\bcuanto (?:pagamos|es|cuesta|sale) (?:de |el |la )?(?!mes)/.test(n)&&!/\bdeb/.test(n)){
    const f=parecido(n.replace(/\b(cuando|paga|pagamos|cuanto|cuesta|sale|recibo|fijo)\b/g,''),S.fijos,'concepto');
    if(!f&&/\b(cuando|cuanto)\b/.test(n)&&pals(n.replace(/\b(cuando|se|paga|pagan|pagamos|cuanto|cuesta|sale|recibo|fijo|pago|es|el|la)\b/g,'')).length)return'No hay un pago fijo de eso.'+(S.fijos.length?' Fijos: '+lista(S.fijos.map(x=>x.concepto))+'.':'');
    if(f&&/\b(cuando|cuanto)\b/.test(n)){const p=proximosFijos(400).find(o=>o.f.id===f.id);return`${f.concepto}: ${eur(f.importe)} ${({1:'al mes',2:'cada dos meses',3:'cada trimestre',6:'cada seis meses',12:'al año'})[+f.frec||1]}${p?', el próximo el '+fmtDc(p.fecha):''}.`}
    const l=proximosFijos(/\bsemana\b/.test(n)?7:31);return l.length?'Próximos pagos: '+lista(l.map(o=>`${o.f.concepto} ${eur0(o.f.importe)} el ${fmtDc(o.fecha)}`))+'.':'No hay pagos fijos en los próximos días.'}
  if(/\b(metas?|ahorrado|ahorros|ahorrando|hucha)\b|\bcuanto (?:llevamos|tenemos|falta|nos falta) (?:para|de)\b/.test(n)&&/\b(cuanto|como|que|van?|llevamos|falta|tenemos)\b/.test(n)){
    const x=parecido(n.replace(/\b(meta|metas|ahorrado|ahorro|llevamos|falta|tenemos)\b/g,''),S.metas,'nombre');const t=m=>{const a=ahorrado(m.id),q=Math.max(0,+m.objetivo-a);return`${m.nombre}: ${eur0(a)} de ${eur0(m.objetivo)}${q>0?`, faltan ${eur0(q)}`:', ¡conseguido!'}`};
    if(x)return t(x)+'.';const p=S.puntuales.filter(v=>!v.hecho);if(!S.metas.length&&p.length)return'No hay metas de ahorro; gastos previstos: '+lista(p.map(v=>`${v.concepto} ${eur0(v.importe)} (${fmtDc(v.fecha)})`))+'.';return S.metas.length?S.metas.map(t).join('; ')+'.':'No hay metas de ahorro.'}
  if(/\b(previstos?|prevision|que gastos vienen|gastos que vienen|cuando es|cuando nos vamos|cuanto tenemos previsto)\b/.test(n)){const x=parecido(n.replace(/\b(cuando|es|previsto|previstos|gastos?|vienen)\b/g,''),S.puntuales.filter(v=>!v.hecho),'concepto');
    if(x)return`${x.concepto}: ${eur0(x.importe)} previsto para el ${fmtDc(x.fecha)}.`;const p=S.puntuales.filter(v=>!v.hecho).sort((a,b)=>a.fecha<b.fecha?-1:1);return p.length?'Previstos: '+lista(p.map(v=>`${v.concepto} ${eur0(v.importe)} (${fmtDc(v.fecha)})`))+'.':'No hay gastos previstos.'}
  return null}
async function entender1(t){t=numerales(t);const n=nz(t),lo=t.toLowerCase().trim().replace(/[.!¡¿?]+$/,'').replace(/^[¿¡]/,'').trim();
  if(!n)return'';
  if(/^(gracias|vale|ok|perfecto|genial|hola|buenas|buenos dias|buenas tardes|buenas noches)$/.test(n))return n==='gracias'?'¡De nada!':'¡Hola! Dime qué quieres hacer.';
  const conEur=/€|\beuros?\b|\beur\b|\bpavos\b/.test(lo);
  const verboDinero=/\b(apunta|apuntame|anota|registra|gast|pag|cobr|ingres|aparta|ahorra|guarda|limite|presupuesto|maximo|meto|meti|metido|transfer|compre|compramos|cuesta|costo|valio|fijo|recibo|previsto|meta|renta|devolv|reembolso)/.test(n);
  const imp=conEur||/\d[.,]\d{1,2}(?!\d)/.test(lo)||verboDinero?importeDe(t):null;
  // preguntas
  if(esPregunta(n)||/\?\s*$/.test(t)||/^(ayuda|dime)\b/.test(n)){const r=contestar(n);if(r)return r}
  // saldar
  if(/\bsald(?:a|ar|ad[oa]|amos|alo|emos)\b|ya (?:te |le )?he pagado lo que (?:te |le )?debia|ya estamos en paz|hemos hecho cuentas|ponernos a cero/.test(n))return F.saldar({ambito:ambDe(n)==='barco'?'seopix':'casa'}).then(r=>r.ok?'Saldado.':r.motivo==='No hay nada que saldar'?'No hay nada que saldar.':'Vale, no lo apunto.');
  // borrar el último apunte
  if(/\b(?:borra|borrar|quita|quitar|elimina|eliminar|deshaz|deshacer|anula|anular)\b.*\bultimo\b|\bdeshaz(?: eso)?$|\bme he equivocado\b/.test(n)&&!/compra|lista/.test(n)){const m=[...S.movs,...S.mios].filter(x=>x.creadoPor===S.me&&!esBanco(x)).sort((a,b)=>(b.ts||0)-(a.ts||0))[0];
    if(!m)return'No encuentro ningún apunte tuyo para borrar.';const r=await F.borrar({tipo:'apunte',id:m.id});return r.ok?'Borrado.':'Vale, no lo borro.'}
  // compra: quitar, vaciar lo comprado
  if(/\b(quita|quitar|borra|borrar|limpia|limpiar|vacia|vaciar|elimina)\b.*\b(lo comprado|lo que ya (?:esta|hemos) comprado|los comprados|lo tachado|tachados)\b/.test(n)){const ids=S.compra.filter(c=>c.hecho).map(c=>c.id);if(!ids.length)return'No hay nada comprado que quitar.';await F.compra_marcar({ids,accion:'quitar'});return'Lista limpia.'}
  let m=lo.match(/^(?:quita|quitar|quítame|borra|borrar|bórrame|elimina|eliminar|saca|sacar|tacha|tachar)\s+(.+?)\s+de\s+la\s+(?:lista(?:\s+de\s+(?:la\s+)?compra)?|compra)$/)||lo.match(/^(?:ya no (?:hace falta|necesitamos|necesito|quiero|compres|compremos))\s+(.+)$/);
  if(m){const ids=[],no=[];for(const c of trocea(m[1])){const x=parecido(c,S.compra,'t');x?ids.push(x.id):no.push(c)}if(ids.length)await F.compra_marcar({ids,accion:'quitar'});return no.length?`No encuentro en la compra: ${lista(no)}.`:'Quitado.'}
  // compra: añadir
  const LISTA='(?:a|en|para)\\s+(?:la\\s+)?(?:lista(?:\\s+de\\s+(?:la\\s+)?compra)?|compra)';
  m=lo.match(new RegExp('^(?:a[ñn]ad[ea]|a[ñn]adir|a[ñn]ádeme|añademe|apunta|apuntar|ap[uú]ntame|anota|anótame|pon|poner|ponme|mete|meter|agrega|agregar|incluye|incluir)\\s+(.+?)\\s+'+LISTA+'$'))
    ||lo.match(new RegExp('^'+LISTA+':?\\s+(.+)$'))
    ||lo.match(/^(?:hay que comprar|hace falta comprar|hay que pillar|tenemos que comprar|tengo que comprar|necesitamos comprar|falta|faltan|nos falta|nos faltan|necesitamos|necesito|no hay|no queda|no quedan|ya no queda|ya no quedan|queda poc[ao]|quedan poc[ao]s|se acab[oó]|se ha acabado|se han acabado|se nos ha acabado|se nos acab[oó]|compra|comprar|compremos|acuérdate de comprar|recuérdame comprar|pilla|coge)\s+(?:de\s+)?(.+)$/)
    ||lo.match(new RegExp('^(.+?)\\s+'+LISTA+'$'))
    ||lo.match(/^(?:a[ñn]ad[ea]|a[ñn]ádeme|añademe|pon|ponme|agrega|apunta|ap[uú]ntame|anota)\s+(?!(?:un|una)\s+(?:gasto|ingreso|tarea|fijo|meta|limite|límite|previsto)\b)(.+)$/);
  if(m&&!conEur&&!/\b(tarea|fijo|meta|limite|presupuesto|previsto|gasto|ingreso|cada (?:dia|semana|mes))\b/.test(nz(m[1]))){const cs=trocea(m[1].replace(/\s+(?:por favor|porfa)$/,''));if(cs.length){await F.compra_anadir({cosas:cs});return'Añadido.'}}
  // compra: marcar comprado
  m=lo.match(/^(?:ya\s+)?(?:he|hemos)\s+(?:comprado|cogido|pillado)\s+(.+)$/)||lo.match(/^(?:ya\s+)?(?:compr[eé]|compramos|cog[ií]|pill[eé])\s+(.+)$/)||lo.match(/^(?:ya\s+)?(?:tengo|tenemos)\s+(.+)$/)||lo.match(/^(?:tacha|marca)\s+(.+?)(?:\s+como\s+comprad[oa]s?)?(?:\s+de\s+la\s+(?:lista|compra))?$/)||lo.match(/^(.+?)\s+(?:ya\s+)?(?:está|esta|están|estan)\s+comprad[oa]s?$/)||lo.match(/^(.+?)\s+comprad[oa]s?$/);
  if(m&&!conEur){const q=nz(m[1]);if(/^(todo|toda la lista|la compra|todo lo de la lista|lo de la lista)$/.test(q)){const ids=S.compra.filter(c=>!c.hecho).map(c=>c.id);if(!ids.length)return'No había nada pendiente.';await F.compra_marcar({ids,accion:'comprado'});return'Todo comprado.'}
    const pend=S.compra.filter(k=>!k.hecho);const ids=[],no=[];for(const c of trocea(m[1])){const x=parecido(c,pend.filter(k=>!ids.includes(k.id)),'t');x?ids.push(x.id):no.push(c)}
    if(ids.length){await F.compra_marcar({ids,accion:'comprado'});return no.length?`Marcado. No encuentro en la compra: ${lista(no)}.`:'Marcado.'}
    if(!/^(?:ya\s+)?(?:tengo|tenemos)\s+que\b/.test(lo))return`No encuentro en la compra: ${lista(no)}.`}
  if(/^(?:ya\s+)?(?:he|hemos)\s+hecho\s+la\s+compra$|^compra hecha$/.test(n)){const ids=S.compra.filter(c=>!c.hecho).map(c=>c.id);if(!ids.length)return'No había nada pendiente en la lista.';if(!await confirmar(`¿Marcar como comprado todo lo de la lista (${ids.length})?`))return'Vale.';await F.compra_marcar({ids,accion:'comprado'});return'Todo comprado.'}
  // nueva tarea
  if(/\b(nueva tarea|tarea nueva|crea (?:una |la )?tarea|anade (?:una |la )?tarea|apunta (?:una |la )?tarea|pon (?:una |la )?tarea|recuerdame|hay que .+ cada|tenemos que .+ cada)\b/.test(n)&&imp==null){
    let nom=lo.replace(/^(?:crea|añade|anade|apunta|pon|una|la|nueva|tarea|recuérdame|recuerdame|hay que|tenemos que|\s)+/g,'').replace(/^(?:tarea\s+)?(?:nueva\s+)?/,'');
    nom=nom.replace(/\b(?:cada\s+\d+\s+(?:d[ií]as?|semanas?|meses?)|todos los d[ií]as|cada d[ií]a|diari[ao]|a diario|cada semana|semanal|todas las semanas|una vez a la semana|cada quince d[ií]as|quincenal|cada dos semanas|cada mes|mensual|todos los meses|una vez al mes)\b/g,'').replace(/\b(?:le toca a|siempre|solo)\s+\S+/g,'').replace(/\b(?:por turnos|a turnos)\b/g,'').replace(/\s+/g,' ').trim().replace(/^(?:de|que)\s+/,'');
    if(!nom)return'¿Cómo se llama la tarea? Por ejemplo: «nueva tarea regar las plantas cada 3 días».';nom=nom[0].toUpperCase()+nom.slice(1,60);
    const cada=cadaDias(n)||7,quien=hayOtro(n)&&/\b(toca a|siempre|solo)\b/.test(n)?'otro':/\b(siempre yo|me toca a mi|solo yo|lo hago yo)\b/.test(n)?'yo':'turno';const zona=zonaDe(nz(nom));
    const v=parecido(nom,S.tareas,'nombre');if(v&&pals(v.nombre).every(w=>pals(nom).includes(w))){await F.tarea_guardar({id:v.id,cada_dias:cada,quien});return'Tarea cambiada.'}
    if(!await confirmar(`¿Crear la tarea «${nom}», cada ${cada===1?'día':cada===7?'semana':cada+' días'}${quien==='turno'?', por turnos':quien==='yo'?', siempre tú':', siempre '+nombre(otro())}? Zona: ${zona}.`))return'Vale, no la creo.';
    await F.tarea_guardar({nombre:nom,zona,cada_dias:cada,quien});return'Tarea creada.'}
  // con importe
  if(imp!=null&&imp>0){
    if(/\b(limite|presupuesto|maximo|tope)\b/.test(n)&&!/\b(pague|gaste|compre)\b/.test(n)){const amb=ambDe(n)||'casa';const c=catEnTexto(n.replace(/\b(limite|presupuesto|maximo|tope|mensual|al mes|pon|ponme|un|de|para)\b/g,''),amb);
      if(!c)return'¿Para qué categoría es el límite? Por ejemplo: «límite de 300 € para supermercado».';await F.limite_guardar({ambito:c.amb==='barco'?'seopix':'casa',cat:c.cat,limite:imp});return'Hecho.'}
    const metaX=S.metas.length?parecido(n.replace(/\b(aparta|apartar|aparto|ahorra|ahorrar|guarda|guardar|meta|para|mete|meter|en|la|euros?)\b/g,''),S.metas,'nombre'):null;
    if(/\b(nueva meta|meta nueva|crea (?:una )?meta|queremos ahorrar|quiero ahorrar|vamos a ahorrar|objetivo de ahorro)\b/.test(n)||(/\bahorrar para\b/.test(n)&&!metaX)){
      let nom=(t.trim().match(/(?:para|meta(?: nueva| de)?)\s+(?:el |la |un |una )?(.+?)(?:\s+(?:de|con)\s+[\d.,]+\s*(?:€|euros?)?.*)?[.!?]*$/i)||[])[1]||'';nom=nom.replace(/[\d.,]+\s*(?:€|euros?)?/g,'').replace(/\b(?:para|antes de|en)\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre).*$/i,'').replace(/\s+/g,' ').trim();
      if(!nom)return'¿Para qué es la meta? Por ejemplo: «nueva meta viaje a Japón de 2000 €».';nom=nom[0].toUpperCase()+nom.slice(1,50);const fecha=fechaFutura(n)||'';
      if(!await confirmar(`¿Crear la meta «${nom}» de ${eur0(imp)}${fecha?' para '+fmtDc(fecha):''}?`))return'Vale, no la creo.';await F.meta_guardar({nombre:nom,objetivo:imp,fecha,tipo:/viaje|vacacion/.test(nz(nom))?'viaje':/imprevist|emergencia|colchon/.test(nz(nom))?'imprevistos':'ahorro'});return'Meta creada.'}
    if((/\b(aparta|apartar|aparto|apartamos|ahorra|ahorrar|guarda|guardar|hucha)\b/.test(n)||(/\b(mete|meter|metemos|pon|anade)\b/.test(n)&&metaX))&&!/conjunta|cuenta comun/.test(n)){
      if(!metaX)return S.metas.length?'¿Para qué meta? Tenéis: '+lista(S.metas.map(k=>k.nombre))+'.':'No hay metas de ahorro: créala con «nueva meta …».';
      const quien=/\b(los dos|ambos|entre los dos|entre ambos)\b/.test(n)?'ambos':hayOtro(n)?'otro':'yo';
      if(!await confirmar(`¿Apartar ${eur(imp)} para «${metaX.nombre}»${quien==='ambos'?' entre los dos':quien==='otro'?' de '+nombre(otro()):''}?`))return'Vale, no lo aparto.';await F.apartar({meta_id:metaX.id,importe:imp,quien});return'Apartado.'}
    const fr=cadaMeses(n);
    if(fr&&!/\b(gaste|pague|compre|he gastado|he pagado|cobre)\b/.test(n)&&!/conjunta/.test(n)){const amb=ambDe(n)||'casa';let concepto=conceptoDe(t.replace(/\b(?:al mes|cada mes|mensual(?:es)?|todos los meses|por mes|bimestral|cada \d+ meses|cada dos meses|trimestral|cada tres meses|al trimestre|por trimestre|semestral|cada seis meses|anual|al año|al ano|cada año|cada ano|una vez al año|gasto fijo|fijo|recibo de|recibo|el d[ií]a \d{1,2}|los d[ií]as \d{1,2}|son|es|cuesta|vale|sale|en (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))\b/gi,' '));
      if(!concepto)return'¿De qué es el gasto fijo? Por ejemplo: «gasto fijo de luz, 50 € al mes, el día 5».';const dm=n.match(/\b(?:el|los) dias? (\d{1,2})\b/);const dia=dm?+dm[1]:1;const mm=(n.match(/\ben (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/)||[])[1];
      const cat=okCat(amb,catDe(amb,concepto,n));const v=parecido(concepto,S.fijos,'concepto');const cambia=!!v&&pals(concepto).every(w=>pals(v.concepto).includes(w));
      if(!await confirmar(`¿${cambia?'Cambiar el fijo «'+v.concepto+'» a':'Crear el gasto fijo «'+concepto+'»,'} ${eur(imp)} ${({1:'al mes',2:'cada dos meses',3:'cada trimestre',6:'cada seis meses',12:'al año'})[fr]}, el día ${dia}${mm?' de '+mm:''} (${amb==='barco'?'Seopix':'casa'}, ${cat})?`))return'Vale, no lo creo.';
      await F.fijo_guardar({id:cambia?v.id:undefined,concepto:cambia?v.concepto:concepto,importe:imp,ambito:amb==='barco'?'seopix':'casa',cat,cada_meses:fr,dia,mes:mm?MESES.indexOf(mm)+1:undefined});return cambia?'Fijo cambiado.':'Fijo creado.'}
    const fut=fechaFutura(n);
    if((/\b(previsto|prevision|vamos a (?:gastar|pagar|tener que pagar)|habra que pagar|tendremos que pagar|nos tocara pagar|hay que pagar|tenemos que pagar|costara|nos va a costar|va a costar)\b/.test(n)||(fut&&!/\b(gaste|pague|compre|he gastado|he pagado|cobre|ayer)\b/.test(n)))&&!/conjunta/.test(n)){
      const concepto=conceptoDe(t.replace(/\b(?:previsto|previsión|prevision|vamos a gastar|vamos a pagar|vamos a tener que pagar|habrá que pagar|habra que pagar|tendremos que pagar|nos tocará pagar|nos tocara pagar|hay que pagar|tenemos que pagar|costará|costara|nos va a costar|va a costar|el mes que viene|el próximo mes|el proximo mes|dentro de \d+ \w+|en (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de \d{4})?|para (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|\d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|mañana|manana)\b/gi,' '));
      if(!concepto)return'¿De qué es el gasto previsto?';const fecha=fut||ymAdd(hoy().slice(0,7),1)+'-01';const amb=ambDe(n)||'casa';const tipo=/viaje|vacacion|hotel|vuelo/.test(nz(concepto))?'viaje':'puntual';
      if(!await confirmar(`¿Apuntar como previsto «${concepto}», ${eur0(imp)} para el ${fmtDc(fecha)}?`))return'Vale, no lo apunto.';await F.previsto_guardar({concepto,importe:imp,fecha,tipo,ambito:amb==='barco'?'seopix':'casa'});return'Previsto apuntado.'}
    return apunteLocal(t,n,imp)}
  // tareas hechas
  const pref=n.match(new RegExp('^(?:ya\\s+)?(?:'+(otroN()||'zzzz')+')\\s+(?:ya\\s+)?(?:ha|hizo|acaba de|termino)\\b'));
  const esOtro=!!pref||(hayOtro(n)&&/\b(lo hizo|la hizo|las hizo|los hizo|ha hecho|hizo)\b/.test(n));
  if(/^(?:ya\s+)?(?:he|hemos|ha|han|acabo de|acabamos de|termine de|terminamos de)\s+\w+/.test(n)||esOtro||/\bhech[ao]s?\b|\bterminad[ao]s?\b|\blist[ao]s?\b|\bya esta\b/.test(n)||/^(?:ya\s+)?\w+(?:e|i|amos)\s+(?:el|la|los|las|al)\b/.test(n)){
    let q=n.replace(new RegExp('\\b'+(otroN()||'zzzz')+'\\b','g'),'').replace(/\b(ya|he|hemos|ha|han|acabo de|acabamos de|termine de|terminamos de|lo hizo|la hizo|hecho|hecha|hechos|hechas|terminado|terminada|listo|lista|esta)\b/g,' ');
    const x=parecido(q,S.tareas,'nombre');
    if(x){await put('tareas/'+x.id,{...x,ultima:hoy(),hechoPor:esOtro?otro():S.me});hecho('Hecha: '+x.nombre+(esOtro?' ('+nombre(otro())+')':''));return'Apuntado, gracias.'}
    if(/^(?:ya\s+)?(?:he|hemos)\s+(?:comprado|cogido)/.test(n))return'No encuentro eso en la compra.';
    if(!/\d/.test(n))return'No encuentro esa tarea.'+tareasTxt()+' Para crearla: «nueva tarea … cada 7 días».'}
  // abrir pestañas
  m=n.match(/^(?:abre|abrir|abreme|ve a|vete a|ir a|ensename|muestra|muestrame|llevame a|ponme)\s+(?:la |el |los |las )?(?:pestana (?:de |del )?|seccion (?:de |del )?)?(.+)$/);
  if(m){const k=TABSAG.find(([re])=>re.test(m[1]));if(k){go(k[1]);$('#dAg').close();return'Abierto.'}}
  // pregunta que no ha cuadrado antes
  {const r=contestar(n);if(r)return r}
  // número suelto: «Mercadona 42»
  if(/\d/.test(n)&&n.split(' ').length<=6){const i2=importeDe(t);if(i2>0&&!/\b(cada|dias?|semanas?)\b/.test(n))return apunteLocal(t,n,i2)}
  // palabras sueltas: a la compra
  if(!/\d/.test(n)&&n.split(' ').length<=5&&!esPregunta(n)&&!/^(no|si|ya|vale|bueno|pues|oye|hola|adios|gracias|nada)\b/.test(n)&&!/\b(he|ha|hemos|han|toca|tarea|cuanto|quien|que)\b/.test(n)){const cs=trocea(t.replace(/[.!?¡¿]+$/,''));if(cs.length&&cs.every(c=>c.split(' ').length<=4)){await F.compra_anadir({cosas:cs});return'Añadido a la compra.'}}
  return AYUDA}
async function entender(t){const partes=String(t).replace(/\s+/g,' ').split(/\.(?=\s|$)|;|\s+(?:y luego|y después|y despues|y también|y tambien|además|ademas)\s+/i).map(x=>x.trim()).filter(Boolean);
  if(partes.length<=1)return entender1(String(t));const rs=[];for(const p of partes){rs.push(await entender1(p))}
  const u=[...new Set(rs.filter(Boolean))];return u.length===1?u[0]:u.filter(r=>r!==AYUDA).join(' ')||AYUDA}

return {S,entender,AG:()=>AG,hoy};
