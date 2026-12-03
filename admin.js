const C=CFG,sb=supabase.createClient(C.URL,C.KEY),$=s=>document.querySelector(s),
E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
SL=s=>s.toLocaleLowerCase("tr").replace(/ç/g,"c").replace(/ğ/g,"g").replace(/ı/g,"i").replace(/ö/g,"o").replace(/ş/g,"s").replace(/ü/g,"u").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"haber",
DT=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,16)},
OK=/^image\/(jpeg|png|webp)$/;
let cats=[],posts=[],cur,flt={c:"",s:""};
const cn=s=>(cats.find(c=>c.slug==s)||{}).name||s,
msg=(t,ok)=>{const m=$("#msg");m.textContent=t;m.className=ok?"ok":"er";m.hidden=false;clearTimeout(msg.t);msg.t=setTimeout(()=>m.hidden=true,4500)},
show=v=>{$("#login").hidden=v!="login";$("#app").hidden=v!="app"},
ck=r=>{if(r.error)throw r.error;return r.data},
rm=u=>sb.storage.from("news").remove([decodeURIComponent(u.split("/news/").pop())]),
V=h=>$("#v").innerHTML=h;
async function boot(){
 const{data:{session}}=await sb.auth.getSession();
 if(!session)return show("login");
 const{data}=await sb.from("admins").select("user_id").eq("user_id",session.user.id).maybeSingle();
 if(!data){await sb.auth.signOut();show("login");return msg("Bu hesap yönetici değil.")}
 await load();show("app");ozet()}
async function load(){cats=ck(await sb.from("categories").select().order("sort"));posts=ck(await sb.from("posts").select("id,slug,title,category,status,featured,published_at,cover_url,images").order("updated_at",{ascending:false}))}
$("#lb").onclick=async()=>{const{error}=await sb.auth.signInWithPassword({email:$("#em").value.trim(),password:$("#pw").value});error?msg("E-posta veya parola hatalı."):boot()};
$("#pw").onkeydown=e=>e.key=="Enter"&&$("#lb").click();
$("#out").onclick=async()=>{await sb.auth.signOut();show("login")};
$("#tabs").onclick=e=>{const t=e.target.dataset.t;if(!t)return;
 ({ozet,liste:()=>{flt.c="";liste()},yeni:()=>form(),tb:()=>{flt.c="thebaronlar";liste()},kat})[t]()};
function ozet(){const p=posts,n=s=>p.filter(x=>x.status==s).length;
 V(`<div class="st">${[["Toplam haber",p.length],["Yayımlanan",n("published")],["Taslak",n("draft")],["Öne çıkan",p.filter(x=>x.featured).length]].map(([a,b])=>`<div class="pn"><b>${b}</b>${a}</div>`).join("")}</div><div class="pn"><h3>Kategoriler</h3>${cats.map(c=>`<p>${E(c.name)}: ${p.filter(x=>x.category==c.slug).length}</p>`).join("")}</div>`)}
function liste(){
 const l=posts.filter(p=>(!flt.c||p.category==flt.c)&&(!flt.s||p.status==flt.s));
 V(`<div class="row"><select id="fc" style="flex:1"><option value="">Tüm kategoriler</option>${cats.map(c=>`<option value="${E(c.slug)}" ${flt.c==c.slug?"selected":""}>${E(c.name)}</option>`).join("")}</select><select id="fs" style="flex:1"><option value="">Tüm durumlar</option><option value="published" ${flt.s=="published"?"selected":""}>Yayında</option><option value="draft" ${flt.s=="draft"?"selected":""}>Taslak</option></select>${flt.c=="thebaronlar"?'<button data-a="newtb">+ TheBaronlar haberi</button>':""}</div>`+(l.length?l.map(p=>`<div class="pn li">${p.cover_url?`<img src="${E(p.cover_url)}" alt="">`:""}<div style="flex:1;min-width:180px"><b>${E(p.title)}</b><br><small>${E(cn(p.category))} · ${p.status=="published"?"Yayında":"Taslak"} · ${new Date(p.published_at).toLocaleString("tr-TR")}</small></div><button class="g2" data-a="star" data-i="${p.id}" title="Ana sayfada öne çıkar">${p.featured?"★":"☆"}</button><button class="g2" data-a="edit" data-i="${p.id}">Düzenle</button><button data-a="del" data-i="${p.id}">Sil</button></div>`).join(""):'<p class="ld">Haber yok. "+ Yeni haber" ile ilk haberi ekleyin.</p>'));
 $("#fc").onchange=e=>{flt.c=e.target.value;liste()};$("#fs").onchange=e=>{flt.s=e.target.value;liste()}}
const gal=()=>$("#gl").innerHTML=cur.images.map((u,i)=>`<div class="pn"><img src="${E(u)}" alt=""><p style="margin-top:8px">${u==cur.cover_url?"<b>★ Kapak</b>":`<button class="g2" data-a="cover" data-i="${i}">Kapak yap</button>`}</p><p class="row"><label class="btn g2" style="margin:0">Değiştir<input type="file" hidden accept="image/jpeg,image/png,image/webp" data-r="${i}"></label><button data-a="rmimg" data-i="${i}">Sil</button></p></div>`).join("");
async function shrink(f){const b=await createImageBitmap(f),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext("2d").drawImage(b,0,0,c.width,c.height);
 let t="image/webp",x=await new Promise(r=>c.toBlob(r,t,.82));if(x.type!=t){t="image/jpeg";x=await new Promise(r=>c.toBlob(r,t,.86))}return[x,t=="image/webp"?"webp":"jpg"]}
async function up(f){if(!OK.test(f.type))throw Error("Sadece JPG, PNG veya WebP yüklenebilir.");
 const[b,x]=await shrink(f),p=crypto.randomUUID()+"."+x;
 ck(await sb.storage.from("news").upload(p,b,{contentType:b.type}));return sb.storage.from("news").getPublicUrl(p).data.publicUrl}
async function form(id,cat){
 cur=id?ck(await sb.from("posts").select().eq("id",id).single()):{title:"",summary:"",body:"",category:cat||(cats[0]||{}).slug,images:[],cover_url:null,featured:false,published_at:new Date().toISOString(),source:""};
 cur.images=cur.images||[];cur.rm=[];
 V(`<div class="pn"><label>Başlık</label><input id="t" value="${E(cur.title)}"><label>Kısa açıklama (spot)</label><textarea id="s">${E(cur.summary)}</textarea><label>Haber metni (paragraflar arasında boş satır bırakın)</label><textarea id="b" class="bd">${E(cur.body)}</textarea><div class="row"><div style="flex:1;min-width:200px"><label>Kategori</label><select id="c">${cats.map(c=>`<option value="${E(c.slug)}" ${c.slug==cur.category?"selected":""}>${E(c.name)}</option>`).join("")}</select></div><div style="flex:1;min-width:200px"><label>Yayın tarihi (ileri tarih = zamanlanmış)</label><input id="d" type="datetime-local" value="${DT(cur.published_at)}"></div></div><label>Kaynak / atıf</label><input id="src" value="${E(cur.source)}" placeholder="Doğrulanabilir kaynak, ör. mahkeme kararı, resmi açıklama"><label><input id="f" type="checkbox" style="width:auto" ${cur.featured?"checked":""}> Ana sayfada öne çıkar</label><label>Fotoğraf ekle (JPG, PNG, WebP; telefondan galeri açılır)</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" multiple><div id="gl" class="th" style="margin-top:8px"></div><p class="row" style="margin-top:14px"><button data-a="pub">Yayınla</button><button class="g2" data-a="drf">Taslak kaydet</button></p></div>`);gal()}
async function save(st){
 const t=$("#t").value.trim();if(!t)return msg("Başlık gerekli.");
 if(st=="published"&&!$("#b").value.trim())return msg("Yayınlamak için haber metni gerekli.");
 const im=cur.images,row={title:t,summary:$("#s").value.trim(),body:$("#b").value,category:$("#c").value,source:$("#src").value.trim(),featured:$("#f").checked,status:st,published_at:new Date($("#d").value||Date.now()).toISOString(),images:im,cover_url:im.includes(cur.cover_url)?cur.cover_url:im[0]||null,updated_at:new Date().toISOString()};
 if(cur.id)ck(await sb.from("posts").update(row).eq("id",cur.id));else ck(await sb.from("posts").insert({...row,slug:SL(t)+"-"+Math.random().toString(36).slice(2,6)}));
 await Promise.all(cur.rm.map(rm));await load();liste();msg(st=="published"?"Haber yayınlandı.":"Taslak kaydedildi.",1)}
function kat(){V(`<div class="pn"><label>Yeni kategori adı</label><div class="row"><input id="kn" style="flex:1"><button data-a="kadd">Ekle</button></div></div>`+cats.map(c=>`<div class="pn row"><b style="flex:1">${E(c.name)} <small>(${E(c.slug)})</small></b><button class="g2" data-a="kren" data-i="${E(c.slug)}">Adı değiştir</button><button data-a="kdel" data-i="${E(c.slug)}">Sil</button></div>`).join(""))}
$("#v").onclick=async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,i=b.dataset.i,p=posts.find(x=>x.id==i);
 try{
  if(a=="edit")form(i);
  else if(a=="newtb")form(null,"thebaronlar");
  else if(a=="star"){ck(await sb.from("posts").update({featured:!p.featured}).eq("id",i));await load();liste()}
  else if(a=="del"){if(!confirm("Bu haber kalıcı olarak silinsin mi?"))return;ck(await sb.from("posts").delete().eq("id",i));await Promise.all((p.images||[]).map(rm));await load();liste();msg("Haber silindi.",1)}
  else if(a=="pub")await save("published");else if(a=="drf")await save("draft");
  else if(a=="cover"){cur.cover_url=cur.images[i];gal()}
  else if(a=="rmimg"){cur.rm.push(cur.images[i]);cur.images.splice(i,1);gal()}
  else if(a=="kadd"){const n=$("#kn").value.trim();if(!n)return;ck(await sb.from("categories").insert({slug:SL(n),name:n,sort:cats.length+1}));await load();kat();msg("Kategori eklendi.",1)}
  else if(a=="kren"){const n=(prompt("Yeni ad",cn(i))||"").trim();if(!n)return;ck(await sb.from("categories").update({name:n}).eq("slug",i));await load();kat()}
  else if(a=="kdel"){if(posts.some(x=>x.category==i))return msg("Bu kategoride haber var; önce haberleri başka kategoriye taşıyın.");if(!confirm("Kategori silinsin mi?"))return;ck(await sb.from("categories").delete().eq("slug",i));await load();kat()}
 }catch(x){msg("Hata: "+(x.message||x))}};
$("#v").onchange=async e=>{const t=e.target;if(t.type!="file")return;
 try{msg("Yükleniyor…",1);
  if(t.dataset.r!==undefined){const i=+t.dataset.r,o=cur.images[i],n=await up(t.files[0]);cur.images[i]=n;if(cur.cover_url==o)cur.cover_url=n;cur.rm.push(o)}
  else for(const f of t.files)cur.images.push(await up(f));
  if(!cur.cover_url)cur.cover_url=cur.images[0];t.value="";gal();msg("Fotoğraf hazır. Kaydetmeyi unutmayın.",1)}
 catch(x){msg("Hata: "+(x.message||x))}};
boot();
