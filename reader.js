const {entries:R,chapters:H,intros:I,refs:F}=DATA,main=document.querySelector('main'),num=x=>String(x).padStart(3,'0'),roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const states={split:'Split peak',same:'Same peak',thin:'One cluster',outside:'Different broad peaks'};
const fmt=x=>x==null?'—':x.toLocaleString('en-US',{maximumFractionDigits:1}),cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
const url=i=>document.querySelector('link[rel=canonical]').href+'#idea/'+i;
function byId(x){return document.getElementById(x)}
function link(h,s){return '<a href="'+h+'" target="_blank" rel="noopener">'+s+'</a>'}
const ref=i=>F[i]?'<li>'+link(F[i][1],F[i][0])+'</li>':'';
const switcher=(prev,next,kind,label)=>'<div class="turn"><a href="#'+kind+'/'+prev+'">Previous '+label+'</a><a href="#'+kind+'/'+next+'">Next '+label+'</a></div>';
function row(r,hover=false){return `<a class="entry" href="#idea/${r.id}" ${hover?'data-sector="'+(r.id-1)+'"':''}><span class="code">${num(r.id)}</span><div><div class="meta">${r.a} / ${r.b} <span>·</span> ${states[r.state]}</div><h3>${r.title}</h3><p>${r.claim}</p></div></a>`}
function home(ch=0){
 document.title=(ch?H[ch-1]+' · ':'')+'100 Maybes';
 main.innerHTML=`<div class="library ${ch?'chapter':''}"><aside class="plate"><div class="plabel"><span>${ch?'Chapter '+roman[ch-1]:'Expression map'}</span><button id="play">Pause</button></div>
 <div class="art"><canvas id="bloom" aria-label="Rotating branching map of the catalogue. The tip colors encode whether each pair peaks together. All entries are accessible in the lists."></canvas><div hidden id="tip"></div></div>
 <div class="modes"><button data-mode="0">Cell types</button><button data-mode="1">Finer clusters</button></div><div id="legend"></div>
 <div class="how">${ch?'Select a bright tip to read an entry.':'Choose a tip to open a conjecture.'} <a href="#methods">How to read this</a></div></aside>
 <section class="contents"><div class="intro"><div class="meta">${ch?'<a href="#home">Catalogue</a> &nbsp; / &nbsp; Chapter '+roman[ch-1]:'Molecular biology &nbsp; / &nbsp; Volume I'}</div>
 <h1>${ch?H[ch-1]:'100 <em>Maybes</em>'}</h1>
 <p>${ch?I[ch-1]:'How do photoreceptors renew their membranes? What sets the interval between hormone pulses? We used AI to develop 100 conjectures from RNA expression patterns across 74 human cell types.'}</p>
 </div>
 ${ch?'<div class="list">'+R.filter(x=>x.ch===ch).map(r=>row(r,true)).join('')+'</div>'+switcher(ch===1?10:ch-1,ch===10?1:ch+1,'chapter','chapter'): `<div class="chlist">${H.map((h,i)=>`<a href="#chapter/${i+1}" class="chapterRow" data-sector="${i}"><span class="code">${roman[i]}</span><span>${h}</span><small>${num(i*10+1)}–${num((i+1)*10)}</small></a>`).join('')}</div>
 <div class="links"><a href="#search">All 100 conjectures</a><a href="#idea/30">Start with #030</a><a href="#methods">Methods and data</a></div>`}
 </section></div>`;specimen(ch)
}
function search(){
 document.title='Search · 100 Maybes';main.innerHTML=`<div class="wide"><div class="meta"><a href="#home">Catalogue</a> &nbsp; / &nbsp; Search</div><h1>All <em>conjectures</em></h1>
 <div class="controls"><input type="search" id="query" placeholder="Gene, cell type, topic or number" aria-label="Search the catalogue"><select id="ch" aria-label="Chapter"><option value="0">All chapters</option>${H.map((s,i)=>'<option value="'+(i+1)+'">'+s+'</option>').join('')}</select><select id="state" aria-label="Evidence filter"><option value="">All comparisons</option>${Object.entries(states).map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('')}<option value="saved">Saved on this device</option></select></div>
 <div class="turn"><span id="matches" aria-live="polite"></span><button id="reset">Clear filters</button></div><div id="hits" class="list"></div></div>`;
 const [q,c,s]=['query','ch','state'].map(byId);
 let params=new URLSearchParams(location.hash.split('?')[1]);q.value=params.get('q')||'';c.value=params.get('ch')||'0';s.value=params.get('s')||'';
 function run(){
 const words=q.value.trim().toLowerCase().replace(/^#/,'').split(/\s+/);
 const hits=R.filter(r=>(!+c.value||+c.value===r.ch)&&(!s.value||(s.value==='saved'?saved().includes(r.id):s.value===r.state))&&words.every(w=>[num(r.id),r.a,r.b,r.title,r.claim,r.cell,r.why,r.rival,r.loss,...r.ens,...r.names,H[r.ch-1]].join(' ').toLowerCase().includes(w)));
 byId('matches').textContent=hits.length+' of 100';byId('hits').innerHTML=hits.length?hits.map(x=>row(x)).join(''):'<p>No matches. Try a gene symbol or clear the filters.</p>';
 history.replaceState(null,'','#search?'+new URLSearchParams({q:q.value,ch:c.value,s:s.value}));
 }
 q.oninput=c.onchange=s.onchange=run;byId('reset').onclick=()=>{q.value='';c.value='0';s.value='';run();q.focus()};run()
}
function saved(){try{return JSON.parse(localStorage.getItem('savedMaybes')||'[]')}catch{return[]}}
function flash(s){byId('toast').textContent=s;clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>byId('toast').textContent='',2400)}
async function copy(s){try{await navigator.clipboard.writeText(s);flash('Copied')}catch{prompt('Copy this text',s)}}
function bars(r,kind){
 const k=kind===1,all=k?r.clusters.map(([t,c,d,n,x,y,quality])=>[cap(t)+' '+c,x,y,d+' · '+fmt(n)+' cells · '+quality+' confidence']):kind===2?r.tissue:r.profile,
 title=['Across cell types','Within the cell type','Across tissues'][kind],unit=kind===2?'nTPM':'nCPM';
 let peak=[1,2].map(n=>Math.max(...all.map(x=>x[n]||0))),lead=all.findIndex(x=>x[2]===peak[1]);
 const one=([l,x,y,desc])=>`<div class="barrow"><div>${cap(l)}${desc?'<small>'+desc+'</small>':''}</div>${[x,y].map((v,i)=>`<div class="barval"><span class="track"><i style="width:${100*(v||0)/(peak[i]||1)}%"></i></span>${fmt(v)}</div>`).join('')}</div>`;
 let show=all.slice(0,k?5:4);if(lead>=show.length)show.push(all[lead]);
 if(k&&all.length>5&&!show.includes(all.at(-1)))show.push(all.at(-1));
 let other=all.filter(x=>!show.includes(x));
 return `<figure><h3>${title}</h3><div class="barrow barhead"><div>${all.length} ${k&&all.length===1?'cluster':['cell types','clusters','tissues'][kind]} · ${unit}</div><b>${r.a}</b><b>${r.b}</b></div>${show.map(one).join('')}${other.length?'<details><summary>Show '+other.length+' more</summary>'+other.map(one).join('')+'</details>':''}<figcaption>Bars show each gene relative to its own peak.${all.some(row=>row[1]==null||row[2]==null)?' A dash marks a missing value.':''}</figcaption></figure>`
}
function reader(i){
 const r=R[i-1],z=r.benchmark;document.title=r.a+' · '+r.title+' · 100 Maybes';
 const d=[r.a,r.b].map((k,j)=>'<li>'+link('https://www.proteinatlas.org/'+r.ens[j],k+' / '+r.ens[j])+' · '+r.names[j]+(r.uni[j]?' · '+link('https://www.uniprot.org/uniprotkb/'+r.uni[j]+'/entry','UniProt'):'')+'</li>').join('');
 const related=R.filter(t=>t.id!==i).sort((a,b)=>(b.cell===r.cell)-(a.cell===r.cell)||(b.ch===r.ch)-(a.ch===r.ch)||Math.abs(a.id-i)-Math.abs(b.id-i)).slice(0,2);
 main.innerHTML=`<div class="read"><aside class="rail"><a href="#home">Catalogue</a><a href="#chapter/${r.ch}">${H[r.ch-1]}</a><hr>${['Conjecture','RNA evidence','Alternative explanation','Data and sources','Related'].map((s,j)=>'<button data-go="sec'+j+'">'+s+'</button>').join('')}</aside>
 <article><div class="meta"><a href="#chapter/${r.ch}">Chapter ${roman[r.ch-1]}</a> &nbsp; / &nbsp; Conjecture ${num(i)}</div>
 <h1 id="sec0">${r.title}</h1><p class="lead">${r.claim}</p>
 <div class="tagline"><span>${r.a} / ${r.b}</span></div>
 <div class="actions"><button id="copy">Copy link</button><button id="save"></button><a href="cards/${num(i)}.png?v=3" download>Save image</a><a href="https://twitter.com/intent/tweet?text=${encodeURIComponent('Conjecture '+num(i)+' / '+r.claim+' '+url(i))}" rel="noopener" target="_blank">Share on X</a></div>
 <h2>Background</h2><p>${r.why}</p>
 <h2 id="sec1">RNA expression</h2><p>${r.info}</p>${bars(r,0)}
 <p>${r.detail}</p>${bars(r,1)}
 ${z?`<p>Of the ${z.pool.toLocaleString('en-US')} comparison genes that also peak in ${r.cell}, ${Math.round(z.fraction*z.pool).toLocaleString('en-US')} peak in a different cluster from ${r.a}. <a href="#methods">Comparison method</a></p><div class="actions"><a href="#swap/${i}">Swap ${r.b} for another gene</a></div>`:''}
 ${bars(r,2)}
 <h2 id="sec2">Alternative explanation</h2><p>${r.rival}</p><div class="loss"><div class="meta">What would count against the conjecture?</div><p>${r.loss}</p></div>
 <h2 id="sec3">Data and sources</h2><p>RNA profiles adapted from the Human Protein Atlas v26.0.</p>
 <ul class="sources">${d}${ref(i)}${ref(-r.ch)}<li>${link('https://www.proteinatlas.org/about/download','Expression datasets')} · ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}</li></ul>
 <div class="actions"><button id="raw">Download entry data</button><button id="cite">Copy citation</button></div>
 <h2 id="sec4">Related conjectures</h2><div class="list">${related.map(x=>row(x)).join('')}</div>
 ${switcher(i===1?100:i-1,i===100?1:i+1,'idea','entry')}</article>
 <aside class="next"><div class="meta">Collection</div><span>${num(i)} / 100</span><div>${switcher(i===1?100:i-1,i===100?1:i+1,'idea','')}</div><a href="#search?s=saved">Saved entries</a></aside></div>`;
 document.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>byId(x.dataset.go).scrollIntoView());
 byId('copy').onclick=()=>copy(url(i));byId('cite').onclick=()=>copy('100 Maybes (2026). '+r.title+'. Conjecture '+num(i)+'. '+url(i)+' · RNA data from Human Protein Atlas v26.0, proteinatlas.org.');
 const save=byId('save');function status(){save.textContent=saved().includes(i)?'Unsave':'Save entry'}status();
 save.onclick=()=>{let x=saved();try{localStorage.setItem('savedMaybes',JSON.stringify(x.includes(i)?x.filter(j=>j!==i):[...x,i]));status();flash(saved().includes(i)?'Saved on this device':'Removed from saved entries')}catch{flash('Storage is unavailable on this device')}};
 byId('raw').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({source:'Human Protein Atlas v26.0, CC BY 4.0, https://www.proteinatlas.org/about/download',profileColumns:['cell type',r.a+' nCPM',r.b+' nCPM'],tissueColumns:['tissue',r.a+' nTPM',r.b+' nTPM'],clusterColumns:['dataset','cluster','annotation','cell count',r.a+' nCPM',r.b+' nCPM','annotation reliability'],...r},null,2)],{type:'application/json'}));a.download=r.a+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
function methods(){
 document.title='How the catalogue works · 100 Maybes';
 main.innerHTML=`<article class="about"><div class="meta"><a href="#home">Catalogue</a> &nbsp; / &nbsp; Methods</div><h1>From RNA profiles to <em>conjectures</em></h1>
 <p class="lead">Two genes can reach their highest expression in the same cell type and still be active in different populations of cells.</p>
 <p>In the kidney, for example, <a href="#idea/30">WDR72 and AQP6</a> both peak in intercalated cells of the collecting duct. The atlas distinguishes two populations. WDR72 RNA is 5.5 times as abundant in type B cells as in type A cells. AQP6 shows the reverse pattern, with about 86 times as much RNA in type A cells.</p>
 <p>This difference led us to ask whether WDR72 plays a larger role in returning pendrin to the surface of type B cells than in moving AQP6 vesicles in type A cells.</p>
 <h2>Selection of gene pairs</h2>
 <p>We used AI to examine expression profiles from the Human Protein Atlas v26.0, select 100 pairs of human genes and formulate a conjecture for each pair. The ten chapters cover 74 cell types. We chose the second gene in each pair for its biological relevance to the first, including cases where their expression patterns diverge.</p>
 <p>For each candidate gene, the cell type under study ranked among its three highest by RNA abundance, with at least 10 normalized counts per million (nCPM). We defined a peak as the highest reported value for a gene across cell types or, within a cell type, across its constituent clusters.</p>
 <h2>How often do the peaks separate?</h2>
 <p>In 82 of the 100 pairs, both genes peaked in the cell type under study. The atlas reported a single cluster for 26 of these pairs. Of the remaining 56, the genes peaked in different clusters in 35 pairs and in the same cluster in 21.</p>
 <div class="result"><div><strong>35</strong>observed splits</div><div><strong>35.1</strong>expected after swaps</div></div>
 <p>We compared each of the 56 pairs with alternatives. We held the first gene fixed and replaced the second with each eligible gene in turn. For WDR72, 58 of 88 replacements peaked in a different cluster. That fraction, 58/88, is the probability of a split for a uniformly chosen replacement.</p>
 <p>Adding the 56 probabilities gives an expectation of 35.1 splits, close to the observed 35. The selected pairs split about as often as other pairs matched by cell type. The size of a split varies considerably. In <a href="#idea/94">growth hormone cells</a>, GH1 expression differs by only 2.8% between the two clusters. In the kidney example, AQP6 differs by a factor of about 86.</p>
 <div class="actions"><a href="#swap/30">Compare genes with WDR72</a><a href="#search?s=split">Explore the 35 splits</a></div>
 <h2>Comparison criteria</h2>
 <p>Each replacement gene had a unique peak of at least 10 nCPM in the same cell type, a reported value in every included cluster of that type and a unique cluster peak. We excluded ambiguous gene symbols and both members of the original pair. We identified clusters by dataset and cluster number and retained only those included in the atlas aggregation.</p>
 <p>The comparison measures how often the top cluster changes. It gives equal weight to small and large differences. The pairs were selected after inspecting the data, and the comparison does not adjust for donor effects or match exact expression levels.</p>
 <h2>Reading the figures</h2>
 <p>The expression map groups the 100 pairs by chapter. In the cell-type view, orange marks pairs whose genes both peak in the cell type under study. In the cluster view, orange marks different peaks, blue marks a shared peak and gray marks pairs outside the 56-pair comparison.</p>
 <p>Cell and cluster profiles use nCPM. Whole-tissue profiles use normalized transcripts per million (nTPM) and reflect the mixture of cells in each tissue. The atlas uses the highest value across its contributing sources for the tissue consensus. Each bar is scaled to that gene’s maximum within its panel. We retained measured zeros and excluded missing values.</p>
 <p>Cluster averages can combine signals from different cells. Cells in a cluster can share a donor. The proposed mechanisms are hypotheses based on these RNA profiles and published studies.</p>
 <h2>Data and references</h2>
 <div class="actions"><a href="evidence.zip?v=4" download>Data and analysis code</a><a href="100-Maybes.pdf?v=4" download>Illustrated PDF</a></div>
 <ul class="sources"><li>${link('https://www.proteinatlas.org/about/download','Human Protein Atlas v26.0')} · ${link('https://www.proteinatlas.org/about/licence','Licence and citation')} · ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. Source for the RNA profiles and figures.</li>
 <li>${link('https://www.proteinatlas.org/humanproteome/single+cell/single+cell+type/data','Cell types, clusters and metadata')} · ${link('https://www.proteinatlas.org/humanproteome/tissue/data','Consensus tissues')}</li><li>${link('https://doi.org/10.1126/sciadv.abh2169','Karlsson et al. A single-cell type transcriptomics map of human tissues. Science Advances (2021).')}</li><li>${link('https://doi.org/10.1126/science.1260419','Uhlén et al. Tissue-based map of the human proteome. Science (2015).')}</li></ul>
 <div class="links"><a href="#search?s=split">Read the 35 splits</a><a href="#home">All chapters</a></div></article>`
}
function swap(i){
 const r=R[i-1],pool=SWAPS[i];if(!pool)return home();
 document.title='Swap a gene · 100 Maybes';
 main.innerHTML=`<article class="about"><div class="meta"><a href="#home">Catalogue</a> &nbsp; / &nbsp; Interactive comparison</div>
 <h1>Swap a <em>gene</em></h1><p class="lead">How often does another gene share the same peak as ${r.a} within ${r.cell}?</p>
 <div class="controls"><select id="example" aria-label="Choose a pair">${R.filter(t=>t.benchmark).map(t=>'<option value="'+t.id+'" '+(t.id===i?'selected':'')+'>#'+num(t.id)+' · '+t.a+' / '+t.b+'</option>').join('')}</select></div>
 <p>Each swap pairs <b>${r.a}</b> with one of ${pool.length.toLocaleString('en-US')} other genes that peak in this cell type. The chart shows their RNA abundance across ${r.clusters.length} clusters.</p>
 <div class="actions"><button id="draw">Swap ${r.b}</button><button id="orig">Restore original</button><a href="#idea/${i}">Read #${num(i)}</a></div>
 <div id="demo" aria-live="polite"></div><h2>Cluster peaks across the catalogue</h2>
 <p>Of the ${pool.length.toLocaleString('en-US')} alternatives, ${Math.round(r.benchmark.fraction*r.benchmark.pool).toLocaleString('en-US')} peak in a different cluster from ${r.a}. Across 56 pairs, the observed number of splits was 35. The expected number after one random replacement per pair was 35.1.</p>
 <div class="links"><a href="#methods">Methods</a><a href="#search?s=split">Browse the splits</a><a href="evidence.zip?v=4" download>Get the data</a></div></article>`;
 let last=-1;
 function paint(ix){
  last=ix;let q=pool[ix],s=q?{...r,b:q[0],clusters:r.clusters.map((v,j)=>[...v.slice(0,5),q[j+2],v[6]])}:r;
  let peak=s.clusters.reduce((p,v)=>v[5]>p[5]?v:p),x=s.clusters[0];
  byId('demo').innerHTML=`<div class="swapline"><span class="meta">${q?'Replacement':'Original pair'}</span><p><b>${x===peak?'Same peak.':'Split peak.'}</b> ${x===peak?`${s.a} and ${s.b} both peak in ${x[0]} ${x[1]}.`:`${s.a} peaks in ${x[0]} ${x[1]} and ${s.b} in ${peak[0]} ${peak[1]}.`}</p></div>${bars(s,1)}${q?link('https://www.proteinatlas.org/'+q[1],q[0]+' in the Human Protein Atlas'):''}`;
  byId('draw').textContent=q?'Swap again':'Swap '+r.b;byId('orig').disabled=!q
 }
 byId('example').onchange=e=>location.hash='swap/'+e.target.value;
 byId('draw').onclick=()=>{let idx;do{idx=Math.floor(Math.random()*pool.length)}while(idx===last);paint(idx)};
 byId('orig').onclick=()=>paint(-1);paint(-1)
}

function route(){
 stopBloom();const [page,n]=location.hash.slice(1).split('?')[0].split('/');let i=Number(n);if(page==="main"){main.focus();return}
 if(page==='swap'&&R[i-1])swap(i);else if(page==='chapter'&&H[i-1])home(i);else if(page==='idea'&&R[i-1])reader(i);else if(page==='methods')methods();else if(page==='search')search();else home();
 window.scrollTo(0,0);main.focus({preventScroll:true})
}
window.addEventListener('hashchange',route);document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();location.hash='search';setTimeout(()=>byId('query')?.focus(),60)}});route();
