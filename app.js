let data; let productVideos; const modules = {}; let saved;try{saved=JSON.parse(localStorage.getItem('surgscope-saved')||'[]')}catch{saved=[]}const $=s=>document.querySelector(s);const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const uniq=a=>[...new Set(a)];const departments=x=>x.departments||[x.dept];const isChina=x=>x.country.includes('中国');const labels={overview:['GLOBAL PRODUCT ATLAS','全球智能外科产品库'],products:['GLOBAL PRODUCT ATLAS','全球产品图谱'],tech:['TECHNOLOGY FRONTIER','技术前沿'],design:['DESIGN RESEARCH','外科机器人产品设计研究'],pain:['CLINICAL INSIGHTS','从临床痛点发现设计机会']};
const siteHeader = $('body > header');
function syncHeaderHeight() {
  const height = Math.ceil(siteHeader.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--site-header-height', `${height}px`);
}
syncHeaderHeight();
new ResizeObserver(syncHeaderHeight).observe(siteHeader);

function goToModule(key) {
  if (key === 'products' && modules.products?.isSaved()) modules.products.reset();
  document.querySelectorAll('nav [data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === key));
  document.getElementById(key).scrollIntoView({behavior: 'instant'});
}
document.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => goToModule(button.dataset.page);
});

function createModule(page) {
  const $ = selector => document.querySelector(`#${page}-${selector.slice(1)}`);
  let category = '全部', sub = '全部', kind = '全部', region = '全部', onlySaved = false;
  function reset() {
    category = sub = kind = region = '全部';
    onlySaved = false;
    $('#search').value = '';
    render();
  }
function render(){
 $('#sectionEn').textContent=labels[page][0];$('#sectionTitle').textContent=onlySaved?'我的产品收藏':labels[page][1];document.querySelector('#savedCount').textContent=saved.length;const isProd=['overview','products'].includes(page);
 let base=isProd?data.products:page==='tech'?data.tech:page==='design'?data.design:data.pain;
 const counts=k=>data.products.filter(x=>k==='全部'||x.kind===k).length;
 $('#typeFilters').hidden=!isProd;$('#typeFilters').innerHTML=isProd?`<span>产品类型</span>${['全部',...uniq(data.products.map(x=>x.kind))].map(t=>`<button aria-pressed="${kind===t}" class="${kind===t?'active':''}" data-kind="${t}">${t==='全部'?'全部产品':t} <small>${counts(t)}</small></button>`).join('')}<select id="${page}-region" aria-label="来源地区"><option value="全部">全部地区</option><option value="中国" ${region==='中国'?'selected':''}>中国 / 中外合资</option><option value="海外" ${region==='海外'?'selected':''}>海外</option></select>`:'';
 $('#typeFilters').querySelectorAll('button').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;category=sub='全部';render()});if($('#region'))$('#region').onchange=e=>{region=e.target.value;category=sub='全部';render()};
 if(isProd)base=base.filter(x=>(kind==='全部'||x.kind===kind)&&(region==='全部'||(region==='中国'?isChina(x):!isChina(x)))&&(!onlySaved||saved.includes(x.id)));
 const cats=['全部',...uniq(base.flatMap(x=>isProd?departments(x):[page==='tech'?x.status:x.tag]))];if(!cats.includes(category))category='全部';$('#tabs').innerHTML=cats.map(x=>`<button class="${category===x?'active':''}" data-cat="${esc(x)}">${esc(x)}${isProd ? ` ${base.filter(product => x === '全部' || departments(product).includes(x)).length}` : ''}</button>`).join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{category=b.dataset.cat;sub='全部';render()});
 let scoped=base.filter(x=>category==='全部'||(isProd?departments(x).includes(category):(page==='tech'?x.status:x.tag)===category));const subs=isProd&&category!=='全部'?['全部',...uniq(scoped.flatMap(x=>x.sub))]:[];if(!subs.includes(sub))sub='全部';$('#subtabs').innerHTML=subs.map(x=>`<button class="${sub===x?'active':''}" data-sub="${esc(x)}">${esc(x)} ${scoped.filter(product => x === '全部' || product.sub?.includes(x)).length}</button>`).join('');$('#subtabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{sub=b.dataset.sub;render()});
 const q=$('#search').value.trim().toLowerCase();let items=scoped.filter(x=>(sub==='全部'||x.sub?.includes(sub))&&JSON.stringify(x).toLowerCase().includes(q));items.sort((a,b)=>$('#sort').value==='new'?b.date.localeCompare(a.date):a.date.localeCompare(b.date));$('#count').textContent=`${items.length} 条收录`;
 $('#results').innerHTML=(isProd?`<div class="catalog-notice"><b>${data.products.length} 条产品 / 代际 / 应用档案</b><span>按标注的事件时间排序；不是所有产品的首次上市时间。仅有年份或月份时不补造日期。</span></div>`:'')+(page==='design'?'<div class="catalog-notice"><b>按发表或案例发布年份排序</b><span>选择方向查看原始研究、设计参考与证据边界。</span></div>':'')+(items.length?(isProd?`<div class="grid">${items.map(productCard).join('')}</div>`:`<div class="list">${items.map(listCard).join('')}</div>`):`<div class="empty"><b>没有匹配的搜索结果</b><p>请尝试其他产品、厂商或关键词。</p><button class="primary" data-reset>重置筛选</button></div>`);$('#results').querySelector('[data-reset]')?.addEventListener('click', reset);$('#overview-extra').innerHTML=isProd?`<p class="coverage-note">${esc(data.catalogNote)} 图片未核实的档案保留文字卡片，不使用其他型号图片代替。</p>`:'';
}

  $('#search').oninput = render;
  $('#sort').onchange = render;
  return {render, reset, isSaved: () => onlySaved, showSaved() {
    reset();
    onlySaved = true;
    render();
  }};
}
function productCard(x){const clinical=x.feedback?.some(f=>f.angle.includes('临床研究'));const safety=x.feedback?.some(f=>f.tone==='安全信息');return `<article class="card" data-open-item="${esc(x.id)}"><div class="card-media ${x.id==='dv5'?'photo':''}"><span class="pill">${esc(x.dept)} · ${esc(x.sub.join(' / '))}</span><button class="bookmark ${saved.includes(x.id)?'on':''}" aria-label="${saved.includes(x.id)?'取消收藏':'收藏'} ${esc(x.name)}" onclick="event.stopPropagation();toggleSave('${x.id}')">${saved.includes(x.id)?'★':'☆'}</button>${x.images.length?zoomableImage(`<img loading="lazy" src="${esc(coverImage(x))}" alt="${esc(x.name)} 产品图片" onerror="retryCover(this,'${x.id}')">`, x.name):`<div class="placeholder"><small>${esc(x.country)} / ${esc(x.kind)}</small><b>${esc(x.name)}</b><small>官方产品图片待核实</small></div>`}</div><div class="card-body"><div class="card-copy"><div class="brandline">${esc(x.brand)}<span>${esc(x.status)}</span></div><h3><button onclick="openItem('${x.id}')">${esc(x.name)}</button></h3><p>${esc(x.principle||x.desc)}</p><div class="pain-preview"><b>解决什么</b> ${esc(x.pain)}</div><div class="tags"><span>${esc(x.country)}</span><span>${esc(x.kind)}</span>${clinical?'<span>有临床研究</span>':''}${safety?'<span class="safety-tag">含监管安全信息</span>':''}</div></div><div class="card-bottom"><span>${esc(x.date.replaceAll('-','.'))}<br><small>${esc(x.event)}</small></span><button onclick="openItem('${x.id}')">原理与反馈 ↗</button></div></div></article>`}
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.target.closest('button, a, input, select, textarea, [role="button"]')) return;
  const card = event.target.closest('[data-open-item]');
  if (card) openItem(card.dataset.openItem);
});
function listCard(x){return `<article class="list-item" tabindex="0" onclick="openItem('${x.id}')" onkeydown="if(event.key==='Enter')openItem('${x.id}')"><time>${esc(x.date)}</time><div><span class="pill ${x.status==='研究中'?'research':''}">${esc(x.status)}</span> <small>${esc(x.tag)}</small><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></div><button aria-label="查看详情">↗</button></article>`}
function coverImage(product) {
  return product.cover || product.images.find(url => !url.startsWith('https://')) || product.images[0];
}
function zoomableImage(image, label) {
  return `<button class="image-zoom-trigger" type="button" aria-label="放大查看 ${esc(label)}">${image}<span class="image-zoom-label" aria-hidden="true">放大</span></button>`;
}

function hideZoomImage(img) {
  const trigger = img.closest('.image-zoom-trigger');
  trigger.hidden = true;
  const notice = trigger.nextElementSibling;
  if (notice?.matches('.coverage-note')) notice.hidden = false;
}

const imageViewer = $('#image-viewer');
const viewerImage = $('#viewer-image');
const viewerNotice = $('#viewer-error');
const viewerOriginal = $('#viewer-original');

document.addEventListener('click', event => {
  const trigger = event.target.closest('.image-zoom-trigger');
  if (!trigger) return;
  const image = trigger.querySelector('img');
  const url = image.currentSrc || image.src;
  viewerNotice.hidden = true;
  viewerImage.hidden = false;
  viewerImage.alt = image.alt;
  viewerImage.src = url;
  viewerOriginal.href = url;
  $('#viewer-caption').textContent = image.alt;
  imageViewer.showModal();
});

viewerImage.addEventListener('error', () => {
  viewerImage.hidden = true;
  viewerNotice.hidden = false;
});

imageViewer.addEventListener('click', event => {
  if (event.target === imageViewer) imageViewer.close();
});

function retryCover(img, id) {
  const product = data.products.find(item => item.id === id);
  const images = [coverImage(product), ...product.images.filter(url => url !== coverImage(product))];
  const next = Number(img.dataset.attempt || 0) + 1;
  if (images[next]) {
    img.dataset.attempt = next;
    img.src = images[next];
  } else {
    img.closest('.image-zoom-trigger').replaceWith(fallback(id));
  }
}
function fallback(id){const d=document.createElement('div');d.className='placeholder';d.innerHTML=`<b>${esc(data.products.find(x=>x.id===id)?.name||'产品图片')}</b><small>图片未能加载 · 请查看官方来源</small>`;return d}
function toggleSave(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{localStorage.setItem('surgscope-saved',JSON.stringify(saved))}catch{}modules.products.render();toast('收藏已更新 · 保存在当前浏览器')}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function renderDesignAnalysis(item) {
  const analysis = item.analysis;
  if (!analysis) return '';
  const chart = item.chart;
  const figure = chart ? `<figure class="design-chart"><figcaption>${esc(chart.title)}</figcaption>${chart.bars.map(([label, value]) => `<div class="design-bar"><span>${esc(label)}</span><meter min="0" max="3" value="${Number(value)}" aria-label="${esc(label)}"></meter><b>${Number(value).toFixed(2)}</b></div>`).join('')}<small>根据原文数据绘制</small></figure>` : '';
  return `<section class="design-analysis"><h3>设计亮点与解决的问题</h3><p>${esc(analysis.highlight)}</p>${renderFigures(item.figures)}<h3>研究发现与适用范围</h3><p>${esc(analysis.evidence)}</p>${figure}<h3>如何用于产品设计</h3><p>${esc(analysis.application)}</p></section>`;
}

function renderImageLicense(license) {
  if (!license) return '';
  return ` · <a href="${esc(license.url)}" target="_blank" rel="noopener">${esc(license.label)}</a>`;
}

function renderFigures(figures) {
  if (!figures?.length) return '';
  const photos = figures.map(({url, caption, source, license}) =>
    `<figure>${zoomableImage(`<img loading="lazy" src="${esc(url)}" alt="${esc(caption)}" onerror="hideZoomImage(this)">`, caption)}
      <figcaption>${esc(caption)} <a href="${esc(source)}" target="_blank" rel="noopener">查看图源 ↗</a>${renderImageLicense(license)}</figcaption></figure>`
  ).join('');
  return `<div class="design-figures">${photos}</div>`;
}

function selectLatestReleasedRobot(products, today) {
  return products
    .filter(product => product.kind === '手术机器人' &&
      product.releaseDate && product.releaseDate <= today)
    .map(product => ({
      product,
      release: product.releaseDate,
      image: [product.cover, ...(product.images || [])].find(url =>
        /^assets\/.+\.(?:avif|jpe?g|png|webp)$/i.test(url))
    }))
    .filter(selection => selection.image)
    .sort((a, b) => b.release.localeCompare(a.release))[0];
}

function renderFeaturedRobot() {
  $('#hero-meta').textContent = '产品库更新 · ' + data.updated.replaceAll('-', '.') + '  ·  来源可追溯';
  const featured = $('#featured-robot');
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai'}).format(new Date());
  const selection = selectLatestReleasedRobot(data.products, today);
  if (!selection) {
    delete featured.dataset.openItem;
    featured.hidden = true;
    return;
  }
  const {product, release, image} = selection;
  featured.innerHTML = `<span class="visual-label">最新发布的手术机器人</span>
    ${zoomableImage(`<img src="${esc(image)}" alt="${esc(product.name)} 产品图" onerror="retryCover(this,'${product.id}')">`, product.name)}
    <div class="visual-bottom"><div><small>${esc(product.dept)} · ${esc(product.releaseEvent || (product.date === release ? product.event : '已核实商业发布'))} · ${esc(release)}</small>
    <strong>${esc(product.name)}</strong></div><button type="button" aria-label="查看 ${esc(product.name)}">↗</button></div>
    <span class="imagecredit">产品图片 · ${esc(product.brand)}</span>`;
  featured.dataset.openItem = product.id;
  featured.querySelector('.visual-bottom button').onclick = () => openItem(product.id);
}

function renderProductVideos(product) {
  const videos = (productVideos?.[product.id] || []).filter(video => /^https:\/\//.test(video.url));
  const groups = [['国内平台', 'cn'], ['海外平台', 'international']];
  const groupsHtml = groups.map(([heading, region]) => {
    const entries = videos.filter(video => video.region === region);
    if (!entries.length) return '';
    return `<div class="product-video-group"><h4>${heading}</h4><ul>${entries.map(video =>
      `<li><a href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">${esc(video.title)} ↗</a>
        <div class="product-video-meta">${esc(video.kind)} · ${esc(video.source)}${video.match === 'family' ? ' · 同系列 / 代际参考' : ' · 对应型号'}</div></li>`
    ).join('')}</ul></div>`;
  }).join('');
  const modelNote = videos.length && videos.every(video => video.match === 'family')
    ? '<p class="coverage-note">该型号的公开视频暂未核实。以下是同系列参考。</p>' : '';
  return `<section class="product-videos"><h3>手术与产品视频</h3>${modelNote}
    ${groupsHtml || `<p class="coverage-note">${productVideos ? '暂未核实该型号的公开视频。' : '视频链接暂时无法加载，请刷新后重试。'}</p>`}</section>`;
}

function renderRobotWorkflow(product) {
  if (product.kind !== '手术机器人') return '';
  const workflow = product.workflow;
  if (!workflow) return '<h3>手术操作流程</h3><p>该型号的操作流程待核实。</p>';
  const steps = workflow.steps.map(([title, description]) =>
    `<li><strong>${esc(title)}</strong><p>${esc(description)}</p></li>`).join('');
  const videoUrls = new Set((productVideos?.[product.id] || []).map(video => video.url));
  const links = (workflow.links || []).filter(([,url]) => /^https:\/\//.test(url) && !videoUrls.has(url))
    .map(([title,url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a></li>`).join('');
  return `<section class="robot-workflow"><h3>手术操作流程</h3>
    <h4>${esc(workflow.title)}</h4><p>${esc(workflow.note)}</p>
    <p class="coverage-note">用于理解代表性术式与设备分工。具体操作按当地适用范围、产品说明书和专业培训执行。</p>
    <ol>${steps}</ol>
    ${links ? `<h4>流程参考资料</h4><ul>${links}</ul>` : ''}</section>`;
}

function openItem(id){let x=[...data.products,...data.tech,...data.pain,...(data.design||[])].find(x=>x.id===id);if(!x)return;const prod=!!x.kind;const design=data.design?.includes(x);$('#detail').innerHTML=`<div class="eyebrow">${esc(x.brand||x.tag)}</div><h2>${esc(x.name||x.title)}</h2><span class="pill ${x.status==='研究中'?'research':''}">${esc(x.status)}</span>${prod?` <span class="pill">${esc(x.country)} · ${esc(x.kind)}</span>`:''}${x.images?.length?`<div class="gallery">${x.images.map((im,i)=>`<figure>${zoomableImage(`<img src="${esc(im)}" alt="${esc(x.name)} 产品图片 ${i+1}" onerror="hideZoomImage(this)">`, x.imageCaptions?.[i] || `${x.name} 产品图片 ${i+1}`)}<p hidden class="coverage-note">图片暂时无法加载，可通过下方图源查看。</p><figcaption>${x.imageCaptions?.[i] ? `${esc(x.imageCaptions[i])} · ` : ''}${i+1} / ${x.images.length} · ${x.imageSources?.[i]?`<a href="${esc(x.imageSources[i])}" target="_blank" rel="noopener">图片来源 ↗</a>`:`图片 © ${esc(x.brand)}`}${renderImageLicense(x.imageLicenses?.[i])}</figcaption></figure>`).join('')}</div>`:prod?'<p class="coverage-note">官方图片待核实，暂以可追溯文字资料呈现。</p>':''}<div class="facts"><span>${x.event?'时间节点':'资料日期'}<b>${esc(x.date)}</b></span><span>${x.event?'事件性质':'证据状态'}<b>${esc(x.event||x.status)}</b></span><span>核验日期<b>${data.updated}</b></span></div>${prod?`<h3>01 · 主要原理</h3><p>${esc(x.principle)}</p><h3>02 · 解决的痛点</h3><p>${esc(x.pain)}</p>${renderProductVideos(x)}<h3>03 · 多方反馈与证据</h3><p class="coverage-note">区分真实研究、厂商表述和编辑分析，不以推测填充好评或差评。</p><div class="feedback-list">${x.feedback.map(f=>`<article class="feedback-item"><div><b>${esc(f.angle)}</b><span class="pill ${f.tone==='安全信息'?'warning-pill':''}">${esc(f.tone)}</span></div><p>${esc(f.text)}</p>${f.url?`<a href="${esc(f.url)}" target="_blank" rel="noopener">原始证据 ↗</a>`:'<small>未作为已验证的产品评价</small>'}</article>`).join('')}</div>`:`<p>${esc(x.desc)}</p>`}${design&&x.analysis?renderDesignAnalysis(x):`<h3>${prod?'04 · 时间与适用范围':'解读与边界'}</h3><p>${esc(x.detail)}</p>`}${prod?renderRobotWorkflow(x):design&&x.analysis?'':renderFigures(x.figures)}<a href="${esc(x.source)}" target="_blank" rel="noopener">${design?'查看原始资料':'产品 / 事件原始来源'} ↗</a>${prod?'<p class="coverage-note">历史召回仅适用于公告所列部件和版本。上市、扩展适应证和研究节点分开解读。</p>':''}`;$('#modal').showModal()}
$('#modal .close').onclick=()=>$('#modal').close();$('#modal').onclick=e=>{if(e.target===$('#modal'))$('#modal').close()};$('#saved').onclick=()=>{if(!modules.products)return;modules.products.showSaved();document.getElementById('products').scrollIntoView({behavior:'instant'})};
function methodology(){$('#detail').innerHTML=`<div class="eyebrow">EDITORIAL PRINCIPLES</div><h2>资料可查，结论有边界。</h2><h3>覆盖范围</h3><p>${esc(data.catalogNote)}</p><h3>按事件时间排序</h3><p>每条明确是首次上市、地区获批、版本发布或研究进展。同一年和月的记录不虚构具体日期。研究中与历史停产平台明确标识。</p><h3>只保留有产品的分类</h3><p>科室及子方向由产品档案生成；跨科室产品在有来源支持时出现在多个分类中。产品类型及地区切换后，自动隐藏空分类。</p><h3>反馈分层</h3><p>临床研究、医生个体使用报告、厂商主张、监管安全信息分别标注。编辑提出的医院实施问题不会冒充医生差评。没有独立研究、患者反馈或成本数据时明确标为待补充。</p><h3>每日核验</h3><p>产品库通过每日资料核验持续更新；没有满足证据与图片门槛的资料时不为更新而更新。首页推荐按已核实的发布或上市日期自动选取。</p>`;$('#modal').showModal()}$('#method').onclick=methodology;$('#method2').onclick=methodology;
$('#weekly').onclick=()=>{$('#detail').innerHTML=`<div class="eyebrow">CATALOG UPDATE · ${data.updated}</div><h2>本期产品库扩充</h2><div class="facts"><span>产品 / 代际 / 应用<b>${data.products.length} 条</b></span><span>科室分类<b>${uniq(data.products.flatMap(departments)).length} 个</b></span><span>中国及合资条目<b>${data.products.filter(isChina).length} 条</b></span></div><p>覆盖史赛克、强生、Intuitive、美敦力、捷迈邦美、施乐辉，以及微创、天智航、精锋、康多、术锐、威高等国内外厂商。</p><p>${esc(data.catalogNote)}</p><p>产品图谱涵盖历史记录，首页推荐展示最近的已核实发布节点。</p>`;$('#modal').showModal()};document.addEventListener('keydown', e => {
  if (e.key !== '/' || document.activeElement.matches('input,textarea,[contenteditable]') || $('#modal').open) return;
  const sections = [...document.querySelectorAll('.content-module')];
  const section = sections.findLast(el => el.getBoundingClientRect().top <= 140) || sections[0];
  e.preventDefault();
  section.querySelector('input').focus();
});
const moduleKeys = ['products', 'tech', 'pain', 'design'];
const catalogRequest = fetch('data.json', { cache: 'no-cache' }).then(response => {
  if (!response.ok) throw new Error('Data request failed');
  return response.json();
});
const videosRequest = fetch('product-videos.json', { cache: 'no-cache' }).then(response => {
  if (!response.ok) throw new Error('Video index request failed');
  return response.json();
}).catch(() => null);

Promise.all([catalogRequest, videosRequest]).then(([dataset, videos]) => {
  data = dataset;
  productVideos = videos;
  renderFeaturedRobot();
  for (const key of moduleKeys) {
    modules[key] = createModule(key);
    modules[key].render();
  }
}).catch(() => {
  for (const key of moduleKeys) $(`#${key}-results`).textContent = '资料加载失败，请刷新重试。';
});
