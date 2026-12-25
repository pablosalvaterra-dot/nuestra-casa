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
/* ---------- asistente local: entiende frases en la propia app, sin Claude ---------- */
const F=Object.fromEntries(T.map(([n,,,fn])=>[n,fn]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.;:"«»]/g,' ').replace(/\s+/g,' ').trim();
const STOPW=new Set('el la los las un una unos unas de del al a en y e o con para por que mi mis su sus lo le ya he ha hemos han hecho hecha esta este hoy tarea tareas como marca'.split(' '));
const raiz=w=>w.length>5?w.slice(0,5):w;
const pals=s=>nz(s).split(' ').filter(w=>w.length>2&&!STOPW.has(w)).map(raiz);
function parecido(txt,lista,campo){const q=pals(txt);let best=null,bs=0;for(const x of lista){const p=pals(typeof campo==='function'?campo(x):x[campo]);if(!p.length)continue;const n=p.filter(w=>q.includes(w)).length;const sc=n/p.length+n*0.01;if(n&&sc>bs){bs=sc;best=x}}return best}
const trocea=s=>String(s).split(/\s*(?:,|\s\by\b\s|\s\be\b\s|\+)\s*/i).map(x=>x.trim().replace(/^(?:un|una|unos|unas|el|la|los|las|de|del)\s+/i,'').replace(/[.!?]+$/,'')).filter(Boolean);
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function fechaDe(n){if(/\banteayer\b/.test(n))return addDays(hoy(),-2);if(/\bayer\b/.test(n))return addDays(hoy(),-1);
  let m=n.match(/\bel (?:dia )?(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?\b/);if(m){const y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):hoy().slice(0,4);return`${y}-${pad(+m[2])}-${pad(+m[1])}`}
  m=n.match(/\bel (?:dia )?(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/);if(m){const mm=MESES.indexOf(m[2])+1;let y=+hoy().slice(0,4);const f=`${y}-${pad(mm)}-${pad(+m[1])}`;return f>hoy()?`${y-1}-${pad(mm)}-${pad(+m[1])}`:f}
  m=n.match(/\bel (?:dia )?(\d{1,2})\b(?!\s*(?:€|eur|euros|con|,|\.\d))/);if(m){let f=hoy().slice(0,8)+pad(+m[1]);if(f>hoy())f=addDays(f.slice(0,8)+'01',-1).slice(0,8)+pad(+m[1]);return f}
  return hoy()}
function importeDe(t){const m=String(t).match(/(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?\b|eur\b|pavos\b)/i)||String(t).match(/(\d+[.,]\d{1,2})\b/)||String(t).match(/\b(\d+)\b(?!\s*(?:de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|[\/-]))/);
  if(!m)return null;const centimos=String(t).match(/(\d+)\s*(?:€|euros?)\s*(?:con\s*)?(\d{1,2})\b/i);if(centimos)return+(centimos[1]+'.'+centimos[2].padStart(2,'0'));return+m[1].replace(',','.')}
const otroN=()=>nz(nombre(otro()));
const nomQ=id=>id===S.me?'tú':nombre(id);
const KWB=[[/gasoil|gasolina|combustible|diesel/,'Combustible'],[/amarre|puerto|pantalan/,'Amarre'],[/varada|pintura|antifouling/,'Varada y pintura'],[/seguro/,'Seguro'],[/tasa|papel|licencia|capitania|matricula/,'Tasas y papeles'],[/limpi/,'Limpieza'],[/cabo|defensa|chaleco|ancla|equip|electronic|gps/,'Equipamiento'],[/motor|aceite|filtro|reparac|taller|mecanic|bateria|helice/,'Mantenimiento']];
const KWP=[[/ropa|zapat|camis|pantal/,'Ropa'],[/comida|cena|restaur|bar\b|cafe/,'Comidas fuera'],[/gimnas|deporte|padel/,'Deporte'],[/regalo/,'Regalos'],[/peluquer|farmacia|crema|medic/,'Salud y belleza'],[/gasolina|taxi|bus|tren|parking/,'Transporte'],[/nomina|sueldo/,'Nómina'],[/cine|concierto|entrada/,'Ocio']];
const catDe=(amb,concepto,n)=>{if(amb==='casa'){const c=catBanco(concepto);if(c!=='Otros')return c;for(const[re,k]of KW)if(re.test(n))return k;return'Otros'}
  for(const[re,k]of(amb==='barco'?KWB:KWP))if(re.test(n))return k;return'Otros'};
const RX=x=>new RegExp('(?<![a-z0-9áéíóúüñ])(?:'+x+')(?![a-z0-9áéíóúüñ])','g');
function conceptoDe(t){let s=' '+String(t).toLowerCase()+' ';const quita=[/\d+(?:[.,]\d{1,2})?\s*(?:€|euros?|eur|pavos)?(?:\s*(?:con\s*)?\d{1,2}(?![\d]))?/g,
  RX('ap[uú]nta(?:me|lo)?|apuntar|anota(?:r)?|a[ñn]ade|registra|pon|mete'),RX('(?:he|hemos|ha|han)\\s+(?:gastado|pagado|cobrado|ingresado|metido|puesto)'),RX('me\\s+(?:han\\s+)?(?:devuelto|devolvieron|pagado|ingresado)|me\\s+devolvi[oó]'),
  RX('gast[eé]|gast[oó]|pagu[eé]|pag[oó]|cobr[eé]|cobr[oó]|ingres[eé]|met[ií]|puse|pago|gasto|ingreso|aporte|aportaci[oó]n|devoluci[oó]n|reembolso'),
  RX('lo|la|los|yo|t[uú]|hoy|ayer|anteayer|euros?|eur'),/el (?:d[ií]a )?\d{1,2}(?:[\/-]\d{1,2}(?:[\/-]\d{2,4})?| de [a-z]+)?/g,
  RX('(?:del|de la|en el|en la|para el|para la|con la|de)\\s+(?:barco|seopix|casa|cuenta conjunta|conjunta|cuenta com[uú]n)'),RX('barco|seopix|conjunta|a medias|personal|privado|solo para m[ií]'),RX(nombre(otro()).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'')),/€/g];
  for(const re of quita)s=s.replace(re,' ');s=s.replace(/\s+/g,' ').trim();const art=/^(?:(?:de|del|en|por|un|una|el|la|los|las|que|y|con|para|a)\s+)+/i,fin=/(?:\s+(?:de|del|en|por|y|que|con|para|el|la|a))+$/i;
  s=s.replace(art,'').replace(fin,'').trim();return s?s[0].toUpperCase()+s.slice(1,80):''}
async function apunteLocal(t,n,imp){const amb=/\b(?:barco|seopix)\b/.test(n)?'barco':/\b(?:personal|privado|solo para mi|solo mio)\b/.test(n)?'personal':'casa';
  let tipo='gasto';const aConj=/conjunta|cuenta comun/.test(n);
  if(aConj&&/\b(?:meto|meti|metido|ingreso|ingrese|ingresado|aporto|aporte|aportado|pongo|puse|puesto|transfiero|transferi|transferido)\b/.test(n))tipo='aporte';
  else if(/\b(?:cobre|cobrado|cobro|ingreso de|devolucion|reembolso|me han (?:pagado|devuelto|ingresado)|me devolvieron)\b/.test(n))tipo='ingreso';
  const on=otroN();let pago='yo';
  if(aConj&&tipo!=='aporte')pago='conjunta';
  else if(on&&new RegExp('\\b'+on+'\\b').test(n)&&/pag/.test(n)&&!/\b(?:pague|he pagado|pago yo|lo pague)\b/.test(n))pago='otro';
  const fecha=fechaDe(n);let concepto=conceptoDe(t);if(tipo==='aporte')concepto='Aportación a la conjunta';if(!concepto)concepto=tipo==='ingreso'?'Ingreso':'Gasto';
  const cat=tipo==='aporte'?'Renta':okCat(amb,catDe(amb,concepto,n));
  const AMB={casa:'de casa',barco:'del Seopix',personal:'personal (solo tuyo)'};
  const quien=amb==='personal'||tipo==='aporte'?'':pago==='conjunta'?', con la cuenta conjunta':pago==='otro'?(tipo==='ingreso'?`, lo cobró ${nombre(otro())}`:`, lo pagó ${nombre(otro())}`):(tipo==='ingreso'?', lo cobraste tú':', lo pagaste tú');
  const txt=tipo==='aporte'?`¿Apuntar que has metido ${eur(imp)} en la cuenta conjunta (${fmtDc(fecha)})?`:`¿Apuntar ${tipo==='ingreso'?'un ingreso':'un gasto'} ${AMB[amb]}: «${concepto}», ${eur(imp)}, ${fmtDc(fecha)}${quien}${amb!=='personal'&&tipo!=='aporte'?', a medias':''}? Categoría: ${cat}.`;
  if(!await confirmar(txt))return'Vale, no lo apunto. Puedes decírmelo de otra forma o apuntarlo con «+».';
  await F.apunte_nuevo({tipo,importe:imp,concepto,fecha,ambito:amb==='barco'?'seopix':amb,cat,pago});return'Apuntado.'}
const TABSAG=[[/inicio|resumen|principal/,'inicio'],[/gasto|apunte|movimiento|cuenta/,'gastos'],[/barco|seopix/,'barco'],[/compra/,'compra'],[/ahorro|meta/,'ahorro'],[/casa|tarea/,'casa']];
const AYUDA='No lo he entendido. Prueba con frases como: «añade leche y huevos a la compra», «he comprado el pan», «apunta 42 € de Mercadona», «apunta 30 € de gasolina del barco», «he fregado los suelos», «¿cuánto llevamos este mes?», «¿quién debe?» o «aparta 50 € para el viaje».';
async function entender(t){const n=nz(t),lo=t.toLowerCase().trim().replace(/[.!¡¿?]+$/,'').replace(/^¿/,''),ym=hoy().slice(0,7),conEur=/€|\beuros?\b|\beur\b|\bpavos\b/.test(lo),imp=conEur||/\d[.,]\d{1,2}\b/.test(lo)||/\b(?:apunta|anota|gast|pag|cobr|ingres|aparta|ahorra|guarda|limite|meto|meti)/.test(n)?importeDe(t):null;
  // preguntas
  if(/\bcuanto\b/.test(n)&&/(?:llevamos|gastad|gastamos|gastado|vamos|va el mes|este mes|del mes)/.test(n)){const amb=/barco|seopix/.test(n)?'barco':/\bcasa\b/.test(n)?'casa':null;
    return amb?`Este mes, ${amb==='barco'?'en el Seopix':'en casa'}: ${eur(gastoMes(ym,amb))}.`:`Este mes lleváis ${eur(gastoMes(ym))} entre los dos (casa ${eur(gastoMes(ym,'casa'))}, Seopix ${eur(gastoMes(ym,'barco'))}). Tu parte: ${eur(miParte(ym))}.`}
  if(/\bsald(?:a|ar|ad[oa]|amos|alo)\b|ya (?:te|le) he pagado lo que (?:te |le )?debia|estamos en paz/.test(n))return F.saldar({ambito:/barco|seopix/.test(n)?'seopix':'casa'}).then(r=>r.ok?'Saldado.':r.motivo==='No hay nada que saldar'?'No hay nada que saldar.':'Vale, no lo apunto.');
  if(/quien debe|cuanto (?:le |te |me )?deb|\bdeuda\b|\bsaldo\b(?! de la conjunta)|como (?:estamos|vamos) de cuentas|las cuentas/.test(n)&&!/conjunta/.test(n)){const b=balance('casa'),bb=balance('barco');
    const f=(x,l)=>!x||x.imp<0.01?`${l}: estáis en paz.`:x.cre===S.me?`${l}: ${nombre(x.deb)} te debe ${eur(x.imp)}.`:x.deb===S.me?`${l}: tú debes ${eur(x.imp)} a ${nombre(x.cre)}.`:`${l}: ${nombre(x.deb)} debe ${eur(x.imp)} a ${nombre(x.cre)}.`;return f(b,'Casa')+' '+f(bb,'Seopix')}
  if(/conjunta|cuenta comun/.test(n)&&(imp==null||/\bcuanto\b|\bhay\b|\bqueda\b/.test(n))&&/\bcuanto\b|\bhay\b|\bqueda\b|\bsaldo\b/.test(n)){const c=conjunta();return`En la cuenta conjunta hay ${eur(c.sal)}; este mes se han gastado de ella ${eur(c.mes)}.`}
  if(/(?:que|lo que) (?:falta|hay|queda|tenemos)\b.*compra|^(?:la )?lista de la compra$|^compra$/.test(n)){const p=S.compra.filter(c=>!c.hecho);return p.length?'En la compra falta: '+p.map(c=>c.t).join(', ')+'.':'La lista de la compra está vacía.'}
  if(/que (?:me |nos |te )?toca|que hay que hacer|tareas (?:pendientes|de hoy)|que tareas/.test(n)){const v=S.tareas.map(x=>({x,e:estadoTarea(x)})).filter(o=>o.e.d<=0).sort((a,b)=>a.e.d-b.e.d);
    return v.length?'Toca: '+v.map(o=>`${o.x.nombre} (${nomQ(turnoDe(o.x))})`).join(', ')+'.':'No hay ninguna tarea pendiente hoy.'}
  if(/\b(?:metas?|ahorrado|ahorros)\b/.test(n)&&/\bcuanto\b|\bcomo\b|\bque\b|\bvan?\b|\bllevamos\b/.test(n)&&imp==null){return S.metas.length?S.metas.map(m=>`${m.nombre}: ${eur0(ahorrado(m.id))} de ${eur0(m.objetivo)}`).join('; ')+'.':'No hay metas de ahorro.'}
  // borrar el último apunte
  if(/\b(?:borra|borrar|quita|elimina|deshaz)\b.*\bultimo\b/.test(n)&&!/compra/.test(n)){const m=[...S.movs,...S.mios].filter(x=>x.creadoPor===S.me&&!esBanco(x)).sort((a,b)=>(b.ts||0)-(a.ts||0))[0];
    if(!m)return'No encuentro ningún apunte tuyo para borrar.';const r=await F.borrar({tipo:'apunte',id:m.id});return r.ok?'Borrado.':'Vale, no lo borro.'}
  // compra
  let m=lo.match(/^(?:quita|quitar|borra|borrar|elimina|eliminar|saca|sacar)\s+(.+?)\s+de\s+la\s+(?:lista\s+(?:de\s+(?:la\s+)?)?)?compras?$/);
  if(m){const ids=[],no=[];for(const c of trocea(m[1])){const x=parecido(c,S.compra,'t');x?ids.push(x.id):no.push(c)}if(ids.length)await F.compra_marcar({ids,accion:'quitar'});return no.length?`No encuentro en la compra: ${no.join(', ')}.`:'Hecho.'}
  m=lo.match(/^(?:a[ñn]ad[ea]|a[ñn]adir|a[ñn]ádeme|apunta|apuntar|ap[uú]ntame|pon|poner|ponme|mete|meter|agrega|agregar|incluye)\s+(.+?)\s+(?:a|en)\s+(?:la\s+)?(?:lista\s+(?:de\s+(?:la\s+)?)?)?compras?$/)
    ||lo.match(/^(?:a|en)\s+la\s+(?:lista\s+de\s+la\s+)?compra:?\s+(.+)$/)||lo.match(/^(?:hay que comprar|falta|faltan|necesitamos|necesito|no (?:hay|queda|quedan))\s+(.+)$/)||lo.match(/^(.+?)\s+(?:a|en|para)\s+la\s+(?:lista\s+de\s+la\s+)?compra$/);
  if(m&&!conEur){const cs=trocea(m[1]);if(!cs.length)return AYUDA;await F.compra_anadir({cosas:cs});return'Añadido.'}
  m=lo.match(/^(?:ya\s+)?(?:he|hemos)\s+comprado\s+(.+)$/)||lo.match(/^(?:ya\s+)?compr[eé]\s+(.+)$/)||lo.match(/^(?:tacha|marca)\s+(.+?)(?:\s+como\s+comprad[oa]s?)?(?:\s+de\s+la\s+compra)?$/);
  if(m&&!conEur){if(/^(?:todo|toda la lista|la compra|todo lo de la lista)$/.test(nz(m[1]))){const ids=S.compra.filter(c=>!c.hecho).map(c=>c.id);if(!ids.length)return'No había nada pendiente.';await F.compra_marcar({ids,accion:'comprado'});return'Todo comprado.'}
    const ids=[],no=[];for(const c of trocea(m[1])){const x=parecido(c,S.compra.filter(k=>!k.hecho),'t');x?ids.push(x.id):no.push(c)}if(ids.length)await F.compra_marcar({ids,accion:'comprado'});
    return no.length?`No encuentro en la compra: ${no.join(', ')}.`:'Marcado.'}
  // con importe
  if(imp!=null&&imp>0){
    if(/\blimite\b/.test(n)){const amb=/barco|seopix/.test(n)?'barco':'casa';const cats=CATS[amb].map(c=>({c}));const x=parecido(n.replace(/limite/g,''),cats,'c');if(!x)return'¿Para qué categoría es el límite? Por ejemplo: «límite de 300 € para supermercado».';
      await F.limite_guardar({ambito:amb==='barco'?'seopix':'casa',cat:x.c,limite:imp});return'Hecho.'}
    if(/\b(?:aparta|apartar|aparto|ahorra|ahorrar|guarda|guardar)\b/.test(n)||(/\bpara\b/.test(n)&&S.metas.length&&parecido(n,S.metas,'nombre')&&/\bmeta\b|\bahorr/.test(n))){const x=parecido(n.replace(/\b(?:aparta|apartar|ahorra|guarda|meta|para)\b/g,''),S.metas,'nombre');
      if(!x)return S.metas.length?'¿Para qué meta? Tienes: '+S.metas.map(k=>k.nombre).join(', ')+'.':'No hay metas de ahorro: créala antes en Ahorro.';
      const quien=/\b(?:los dos|ambos|entre los dos|entre ambos)\b/.test(n)?'ambos':otroN()&&new RegExp('\\b'+otroN()+'\\b').test(n)?'otro':'yo';
      if(!await confirmar(`¿Apartar ${eur(imp)} para «${x.nombre}»${quien==='ambos'?' entre los dos':quien==='otro'?' de '+nombre(otro()):''}?`))return'Vale, no lo aparto.';await F.apartar({meta_id:x.id,importe:imp,quien});return'Apartado.'}
    return apunteLocal(t,n,imp)}
  // tareas
  const quitaT=s=>s.replace(/^(?:ya\s+)?(?:he|hemos|ha|han|marca|marcar)\s+/,'').replace(/\b(?:como\s+)?hech[ao]s?\b/,'');
  const esOtro=otroN()&&new RegExp('^(?:ya\\s+)?'+otroN()+'\\s+(?:ya\\s+)?(?:ha|hizo)\\b').test(n);
  if(/^(?:ya\s+)?(?:he|hemos|ha|han)\s+\w+/.test(n)||esOtro||/\bhech[ao]s?\b|\bterminad[ao]\b|\blist[ao]\b/.test(n)){const x=parecido(quitaT(esOtro?n.replace(new RegExp('^(?:ya\\s+)?'+otroN()+'\\s+'),''):n),S.tareas,'nombre');
    if(x){await put('tareas/'+x.id,{...x,ultima:hoy(),hechoPor:esOtro?otro():S.me});hecho('Hecha: '+x.nombre+(esOtro?' ('+nombre(otro())+')':''));return'Apuntado, gracias.'}}
  // abrir pestañas
  m=n.match(/^(?:abre|abrir|abreme|ve a|vete a|ir a|ensename|muestra|muestrame|llevame a|pon)\s+(?:la |el |los |las )?(?:pestana (?:de |del )?)?(.+)$/);
  if(m){const k=TABSAG.find(([re])=>re.test(m[1]));if(k){go(k[1]);$('#dAg').close();return'Abierto.'}}
  return AYUDA}

return {S,entender,AG:()=>AG,hoy};
