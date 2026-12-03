const C=CFG,$=s=>document.querySelector(s),E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
D=d=>new Date(d).toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}),
api=async q=>{const r=await fetch(C.URL+"/rest/v1/"+q,{headers:{apikey:C.KEY,Authorization:"Bearer "+C.KEY}});if(!r.ok)throw Error(r.status);return r.json()},
Q=new URLSearchParams(location.search),M=$("#m"),NF=t=>`<p class="ld">${t}</p>`,
LIST="posts?select=slug,title,summary,cover_url,category,published_at,featured&status=eq.published&order=published_at.desc";
function meta(t,d,img,url,ld){document.title=t;
 [["description",d],["og:title",t],["og:description",d],["og:image",img],["og:url",url],["og:type",ld?"article":"website"],["twitter:card","summary_large_image"]].forEach(([k,v])=>{if(!v)return;const n=k.includes(":")&&k!="twitter:card"?"property":"name";let e=document.querySelector(`meta[${n}="${k}"]`);if(!e){e=document.createElement("meta");e.setAttribute(n,k);document.head.append(e)}e.content=v});
 let c=document.querySelector("link[rel=canonical]");if(!c){c=document.createElement("link");c.rel="canonical";document.head.append(c)}c.href=url;
 if(ld){const s=document.createElement("script");s.type="application/ld+json";s.textContent=JSON.stringify(ld);document.head.append(s)}}
(async()=>{
 $("#yr").textContent=new Date().getFullYear();$("#sn").textContent=C.NAME;
 const nm=C.NAME.split(" ");$("#lg").innerHTML=`<b>${E(nm[0])}</b> ${E(nm.slice(1).join(" "))}`;
 try{
  const cats=await api("categories?select=*&order=sort"),cn=Object.fromEntries(cats.map(c=>[c.slug,c.name])),k=Q.get("k"),h=Q.get("h");
  $("#nav").innerHTML=`<a href="./" class="${location.search?"":"on"}">Ana Sayfa</a>`+cats.map(c=>`<a href="?k=${E(c.slug)}" class="${k==c.slug?"on":""}">${E(c.name)}</a>`).join("");
  api(LIST+"&category=eq.son-dakika&limit=8").then(r=>{if(r.length){$("#tk").hidden=false;$("#tk").innerHTML=`<span><b>SON DAKİKA ●</b> ${r.map(p=>`<a href="?h=${E(p.slug)}">${E(p.title)}</a>`).join("")}</span>`}}).catch(()=>{});
  const card=p=>`<a class="card" href="?h=${E(p.slug)}">${p.cover_url?`<img loading="lazy" src="${E(p.cover_url)}" alt="${E(p.title)}">`:'<div class="ph"></div>'}<div class="tx"><span class="tag">${E(cn[p.category])}</span><h3>${E(p.title)}</h3><time>${D(p.published_at)}</time></div></a>`,
  hero=p=>`<a class="hero" href="?h=${E(p.slug)}">${p.cover_url?`<img src="${E(p.cover_url)}" alt="${E(p.title)}" fetchpriority="high">`:""}<div><span class="tag">${E(cn[p.category])}</span><h2>${E(p.title)}</h2><p>${E(p.summary)}</p><time>${D(p.published_at)}</time></div></a>`,
  grid=l=>l.length?hero(l[0])+`<div class="g">${l.slice(1).map(card).join("")}</div>`:NF("Bu bölümde henüz haber yok.");
  if(h){
   const[p]=await api("posts?select=*&slug=eq."+encodeURIComponent(h));
   if(!p)return M.innerHTML=NF("Haber bulunamadı.");
   const url=C.SITE+"/?h="+p.slug,im=[...new Set([p.cover_url,...(p.images||[])].filter(Boolean))];
   meta(p.title+" | "+C.NAME,p.summary||p.title,p.cover_url,url,{"@context":"https://schema.org","@type":"NewsArticle",headline:p.title,description:p.summary,image:im,datePublished:p.published_at,dateModified:p.updated_at,mainEntityOfPage:url,articleSection:cn[p.category],author:{"@type":"Organization",name:C.NAME},publisher:{"@type":"Organization",name:C.NAME}});
   M.innerHTML=`<article class="art"><a class="tag" href="?k=${E(p.category)}">${E(cn[p.category])}</a><h1>${E(p.title)}</h1><p class="lead">${E(p.summary)}</p><time datetime="${E(p.published_at)}">${D(p.published_at)}</time>${p.cover_url?`<img src="${E(p.cover_url)}" alt="${E(p.title)}" fetchpriority="high">`:""}${E(p.body).split(/\n{2,}/).map(t=>"<p>"+t.replace(/\n/g,"<br>")+"</p>").join("")}${im.filter(u=>u!=p.cover_url).map(u=>`<img loading="lazy" src="${E(u)}" alt="${E(p.title)}">`).join("")}${p.source?`<p class="src">Kaynak: ${E(p.source)}</p>`:""}</article>`;
  }else if(k){
   if(!cn[k])return M.innerHTML=NF("Kategori bulunamadı.");
   const l=await api(LIST+"&category=eq."+encodeURIComponent(k)+"&limit=60");
   meta(cn[k]+" Haberleri | "+C.NAME,cn[k]+" kategorisindeki en son haberler.",l[0]&&l[0].cover_url,C.SITE+"/?k="+k);
   M.innerHTML=(k=="thebaronlar"?`<div class="bar bl"><svg viewBox="0 0 24 24" width="48" height="48" fill="#d90429" aria-hidden="true"><path d="M3 18h18v2H3zM3 7l5 4 4-6 4 6 5-4-2 10H5z"/></svg><div class="tb"><small>THE</small>BARONLAR</div></div>`:`<div class="bar"><h1>${E(cn[k])}</h1></div>`)+grid(l);
  }else{
   const all=await api(LIST+"&limit=60");
   meta(C.NAME+" – Suç ve Çete Haberleri",$("meta[name=description]").content,"",C.SITE+"/");
   if(!all.length)return M.innerHTML=NF("Henüz haber yayımlanmadı.");
   const f=all.find(p=>p.featured)||all[0];
   M.innerHTML=grid([f,...all.filter(p=>p!==f).sort((a,b)=>b.featured-a.featured)]);
  }
 }catch(e){M.innerHTML=NF("Haberler yüklenemedi. config.js ayarlarını kontrol edin.")}
})();
