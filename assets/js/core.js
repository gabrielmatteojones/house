const Z='Europe/Rome',K='jh18f-reg',$=id=>document.getElementById(id);
const hm=s=>new Date(s).toLocaleTimeString('it-IT',{timeZone:Z,hour:'2-digit',minute:'2-digit'});
const ore=r=>r.uscita?(new Date(r.uscita)-new Date(r.entrata))/36e5:0;
const Store={
 get(){try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return[]}},
 set(a){localStorage.setItem(K,JSON.stringify(a));Sync.push()},
 merge(b){const m=new Map(this.get().map(r=>[r.id,r]));b.forEach(r=>{const o=m.get(r.id);if(!o||r.modificato>o.modificato)m.set(r.id,r)});localStorage.setItem(K,JSON.stringify([...m.values()]))}};
const Sync={h:()=>({'x-pw':localStorage.getItem('jh18f-pw')||''}),
 async push(){try{await fetch('/.netlify/functions/sync',{method:'POST',headers:this.h(),body:JSON.stringify(Store.get())})}catch(e){}},
 async pull(){try{const r=await fetch('/.netlify/functions/sync',{headers:this.h()});if(r.ok){Store.merge(await r.json());document.dispatchEvent(new Event('reg'))}}catch(e){}}};
const Timbra={
 aperta:()=>Store.get().find(r=>!r.uscita&&!r.eliminato),
 open(){const o=this.aperta();$('tm-st').textContent=o?'In corso: '+o.luogo+' dalle '+hm(o.entrata):'Nessuna timbratura aperta';$('tm-go').textContent=o?'Timbra uscita':'Timbra entrata';$('tm').showModal()},
 go(){const a=Store.get(),o=a.find(r=>!r.uscita&&!r.eliminato),n=new Date().toISOString();
  if(o){o.uscita=n;o.modificato=n}else a.push({id:crypto.randomUUID(),luogo:$('tm-l').value,data:new Date().toLocaleDateString('sv',{timeZone:Z}),entrata:n,uscita:null,note:$('tm-n').value,fonte:'web',dispositivo:'portale',modificato:n,eliminato:false});
  Store.set(a);$('tm').close();document.dispatchEvent(new Event('reg'))}};
Sync.pull();
