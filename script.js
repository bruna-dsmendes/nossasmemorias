// =============================================
// CONFIGURAÇÕES
// =============================================
const DATA_INICIO = new Date('2024-05-30T00:00:00');

// =============================================
// TELA DE ABERTURA
// =============================================
document.getElementById('btn-abrir').addEventListener('click', function () {
    document.getElementById('envelope').classList.add('fechado');
    const music = document.getElementById('bg-music');
    if (music) { music.volume = 0.4; music.play().catch(() => {}); }
});

// =============================================
// NAVEGAÇÃO POR PÁGINAS
// =============================================
const menuToggle = document.getElementById('menu-toggle');
const menuLinks  = document.getElementById('menu-links');
menuToggle.addEventListener('click', () => menuLinks.classList.toggle('aberto'));

function navegarPara(pageId) {
    // Esconde todas as páginas
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Mostra a página alvo
    const target = document.getElementById('page-' + pageId);
    if (target) {
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // Atualiza link ativo no menu
    document.querySelectorAll('.nav-link').forEach(l => {
        l.classList.toggle('active', l.dataset.page === pageId);
    });
    // Fecha menu mobile
    menuLinks.classList.remove('aberto');

    // Rebuilda carrosseis ao entrar na página (garante dimensionamento correto)
    if (pageId === 'momentos') { setTimeout(buildCarousel, 50); }
    if (pageId === 'videos')   { setTimeout(buildVidCarousel, 50); }
    if (pageId === 'diario')   { renderDiario(); }
    if (pageId === 'datas')    { renderDatas(); }
}

// Clique nos links do menu
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        navegarPara(link.dataset.page);
    });
});

// =============================================
// CONTADOR
// =============================================
function atualizarContador() {
    const diff = new Date() - DATA_INICIO;
    if (diff < 0) return;
    const anos  = Math.floor(diff / 31557600000);
    const meses = Math.floor((diff % 31557600000) / 2629800000);
    const dias  = Math.floor((diff % 2629800000)  / 86400000);
    const horas = Math.floor((diff % 86400000)    / 3600000);
    const mins  = Math.floor((diff % 3600000)     / 60000);
    const segs  = Math.floor((diff % 60000)       / 1000);
    const el = document.getElementById('contador');
    if (el) el.innerHTML =
        `🐉 Juntos há <strong>${anos} ano${anos!==1?'s':''}</strong>, ` +
        `<strong>${meses} ${meses!==1?'meses':'mês'}</strong>, ` +
        `<strong>${dias} dia${dias!==1?'s':''}</strong>, ` +
        `${horas}h ${mins}m ${segs}s ❤️`;
}
atualizarContador();
setInterval(atualizarContador, 1000);

// =============================================
// PARTÍCULAS MÁGICAS HP
// =============================================
const HP_PARTS = ['✨','⭐','🐍','🦅','💚','💙','🌟','⚡'];
const MAX_PART  = 12;
function createParticula() {
    if (document.querySelectorAll('.heart').length >= MAX_PART) return;
    const h = document.createElement('div');
    h.classList.add('heart');
    h.textContent = HP_PARTS[Math.floor(Math.random() * HP_PARTS.length)];
    h.style.left              = Math.random() * 97 + 'vw';
    h.style.animationDuration = (Math.random() * 5 + 5) + 's';
    h.style.fontSize          = (Math.random() * 14 + 10) + 'px';
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 10500);
}
setInterval(createParticula, 800);

// =============================================
// STORAGE
// =============================================
function getStorage(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } }
function setStorage(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

// =============================================
// CARROSSEL DE FOTOS
// =============================================
let carouselFotos = [];
let carouselIdx   = 0;
let slidesPerView = 3;

function getSPV() {
    if (window.innerWidth <= 700) return 1;
    if (window.innerWidth <= 960) return 2;
    return 3;
}

function coletarFotos() {
    const out = [];
    document.querySelectorAll('#photo-grid img').forEach(img => {
        if (img.dataset.broken !== '1' && img.complete && img.naturalWidth > 0)
            out.push({ src: img.src, legenda: img.alt || '' });
    });
    getStorage('admin_fotos').forEach(f => out.push({ src: f.src, legenda: f.legenda || '' }));
    return out;
}

function buildCarousel() {
    carouselFotos = coletarFotos();
    slidesPerView = getSPV();
    carouselIdx   = 0;
    const track = document.getElementById('carousel-track');
    track.innerHTML = '';
    carouselFotos.forEach((f, i) => {
        const slide = document.createElement('div');
        slide.classList.add('carousel-slide');
        const img = document.createElement('img');
        img.src = f.src; img.alt = f.legenda; img.loading = 'lazy';
        img.addEventListener('click', () => abrirLightbox(i));
        const leg = document.createElement('div');
        leg.classList.add('slide-legenda');
        leg.textContent = f.legenda;
        slide.appendChild(img); slide.appendChild(leg);
        track.appendChild(slide);
    });
    buildDots('carousel-dots', carouselFotos.length, slidesPerView, i => { carouselIdx = i; updateCarousel(); });
    updateCarousel();
}


function buildDots(containerId, total, spv, onClick) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    const groups = Math.ceil(total / spv);
    for (let i = 0; i < groups; i++) {
        const d = document.createElement('button');
        d.classList.add('dot');
        if (i === 0) d.classList.add('active');
        d.setAttribute('aria-label', `Grupo ${i+1}`);
        d.addEventListener('click', () => onClick(i));
        el.appendChild(d);
    }
}

function updateCarousel() {
    const track = document.getElementById('carousel-track');
    const slides = track.querySelectorAll('.carousel-slide');
    if (!slides.length) return;
    slidesPerView = getSPV();
    const groups  = Math.ceil(carouselFotos.length / slidesPerView);
    carouselIdx   = Math.min(carouselIdx, groups - 1);
    const sw = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${carouselIdx * slidesPerView * (sw + 2)}px)`;
    document.querySelectorAll('#carousel-dots .dot').forEach((d, i) => d.classList.toggle('active', i === carouselIdx));
    document.getElementById('carousel-prev').disabled = carouselIdx === 0;
    document.getElementById('carousel-next').disabled = carouselIdx >= groups - 1;
}

document.getElementById('carousel-prev').addEventListener('click', () => { if (carouselIdx > 0) { carouselIdx--; updateCarousel(); } });
document.getElementById('carousel-next').addEventListener('click', () => {
    if (carouselIdx < Math.ceil(carouselFotos.length / getSPV()) - 1) { carouselIdx++; updateCarousel(); }
});

let tsX = 0;
document.getElementById('carousel-track').addEventListener('touchstart', e => { tsX = e.changedTouches[0].clientX; }, { passive: true });
document.getElementById('carousel-track').addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - tsX;
    if (Math.abs(dx) > 40) { if (dx < 0) document.getElementById('carousel-next').click(); else document.getElementById('carousel-prev').click(); }
});

// =============================================
// LIGHTBOX FOTOS
// =============================================
let lbIndex = 0;
function abrirLightbox(i) { lbIndex = i; document.getElementById('lightbox').classList.remove('hidden'); document.body.style.overflow = 'hidden'; renderLightbox(); }
function fecharLightbox() { document.getElementById('lightbox').classList.add('hidden'); document.body.style.overflow = ''; }
function renderLightbox() {
    const f = carouselFotos[lbIndex]; if (!f) return;
    const img = document.getElementById('lb-img');
    img.style.opacity = '0'; img.src = f.src;
    img.onload = () => { img.style.transition = 'opacity 0.2s'; img.style.opacity = '1'; };
    document.getElementById('lb-legenda').textContent = f.legenda || '';
    document.getElementById('lb-counter').textContent = `${lbIndex + 1} / ${carouselFotos.length}`;
    document.getElementById('lb-prev').disabled = lbIndex === 0;
    document.getElementById('lb-next').disabled = lbIndex === carouselFotos.length - 1;
}
document.getElementById('lb-close').addEventListener('click', fecharLightbox);
document.getElementById('lb-prev').addEventListener('click', () => { if (lbIndex > 0) { lbIndex--; renderLightbox(); } });
document.getElementById('lb-next').addEventListener('click', () => { if (lbIndex < carouselFotos.length - 1) { lbIndex++; renderLightbox(); } });
document.getElementById('lightbox').addEventListener('click', function(e) { if (e.target === this) fecharLightbox(); });

let lbTsX = 0;
document.getElementById('lightbox').addEventListener('touchstart', e => { lbTsX = e.changedTouches[0].clientX; }, { passive: true });
document.getElementById('lightbox').addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - lbTsX;
    if (Math.abs(dx) > 40) { if (dx < 0 && lbIndex < carouselFotos.length-1) { lbIndex++; renderLightbox(); } if (dx > 0 && lbIndex > 0) { lbIndex--; renderLightbox(); } }
});

// =============================================
// CARROSSEL DE VÍDEOS — thumbnail real via <video>
// =============================================
let vidList          = [];
let vidIdx           = 0;
let vidSPV           = 3;
// Guarda referências aos elementos <video> dos cards para poder dar pause/load
const vidElements    = [];

function coletarVideos() {
    const out = [];
    document.querySelectorAll('#video-grid video').forEach(v => {
        out.push({ src: v.dataset.src, legenda: v.dataset.legenda || '' });
    });
    getStorage('admin_videos').forEach(v => out.push({ src: v.src, legenda: v.legenda || '' }));
    return out;
}

function buildVidCarousel() {
    vidList = coletarVideos();
    vidSPV  = getSPV();
    vidIdx  = 0;
    vidElements.length = 0;

    const track = document.getElementById('vid-track');
    track.innerHTML = '';

    vidList.forEach((v, i) => {
        const slide = document.createElement('div');
        slide.classList.add('carousel-slide');

        // Card com vídeo real como thumbnail
        const card = document.createElement('div');
        card.classList.add('vid-card');

        // Elemento <video> muted para mostrar o frame
        const videoEl = document.createElement('video');
        videoEl.src           = v.src;
        videoEl.muted         = true;
        videoEl.preload       = 'metadata';
        videoEl.playsInline   = true;
        videoEl.currentTime   = 1; // pula 1s para pegar frame mais interessante
        // Força carregar metadata para exibir thumbnail
        videoEl.addEventListener('loadedmetadata', () => {
            videoEl.currentTime = Math.min(1, videoEl.duration * 0.1);
        });
        videoEl.addEventListener('mouseenter', () => { videoEl.play().catch(()=>{}); });
        videoEl.addEventListener('mouseleave', () => { videoEl.pause(); videoEl.currentTime = Math.min(1, videoEl.duration * 0.1 || 1); });
        vidElements.push(videoEl);

        // Overlay play
        const overlay = document.createElement('div');
        overlay.classList.add('vid-overlay');
        const playBtn = document.createElement('div');
        playBtn.classList.add('vid-play');
        playBtn.textContent = '▶';
        const nome = document.createElement('div');
        nome.classList.add('vid-nome');
        nome.textContent = v.legenda;
        overlay.appendChild(playBtn);
        overlay.appendChild(nome);

        card.appendChild(videoEl);
        card.appendChild(overlay);
        card.addEventListener('click', () => abrirVidLightbox(i));

        const leg = document.createElement('div');
        leg.classList.add('slide-legenda');
        leg.textContent = v.legenda;

        slide.appendChild(card);
        slide.appendChild(leg);
        track.appendChild(slide);
    });

    buildDots('vid-dots', vidList.length, vidSPV, i => { vidIdx = i; updateVidCarousel(); });
    updateVidCarousel();
}

function updateVidCarousel() {
    const track  = document.getElementById('vid-track');
    const slides = track.querySelectorAll('.carousel-slide');
    if (!slides.length) return;
    vidSPV       = getSPV();
    const groups = Math.ceil(vidList.length / vidSPV);
    vidIdx       = Math.min(vidIdx, groups - 1);
    const sw     = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${vidIdx * vidSPV * (sw + 2)}px)`;
    document.querySelectorAll('#vid-dots .dot').forEach((d, i) => d.classList.toggle('active', i === vidIdx));
    document.getElementById('vid-prev').disabled = vidIdx === 0;
    document.getElementById('vid-next').disabled = vidIdx >= groups - 1;
}

document.getElementById('vid-prev').addEventListener('click', () => { if (vidIdx > 0) { vidIdx--; updateVidCarousel(); } });
document.getElementById('vid-next').addEventListener('click', () => {
    if (vidIdx < Math.ceil(vidList.length / getSPV()) - 1) { vidIdx++; updateVidCarousel(); }
});

let vtX = 0;
document.getElementById('vid-track').addEventListener('touchstart', e => { vtX = e.changedTouches[0].clientX; }, { passive: true });
document.getElementById('vid-track').addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - vtX;
    if (Math.abs(dx) > 40) { if (dx < 0) document.getElementById('vid-next').click(); else document.getElementById('vid-prev').click(); }
});

// =============================================
// LIGHTBOX VÍDEO
// =============================================
let vlbIndex = 0;
function abrirVidLightbox(i) {
    vlbIndex = i;
    // Para preview dos cards
    vidElements.forEach(v => { try { v.pause(); } catch(e){} });
    document.getElementById('vid-lightbox').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderVidLightbox();
}
function fecharVidLightbox() {
    const v = document.getElementById('vlb-video');
    v.pause(); v.src = '';
    document.getElementById('vid-lightbox').classList.add('hidden');
    document.body.style.overflow = '';
}
function renderVidLightbox() {
    const vid = vidList[vlbIndex]; if (!vid) return;
    const v = document.getElementById('vlb-video');
    v.src = vid.src; v.load();
    document.getElementById('vlb-legenda').textContent = vid.legenda || '';
    document.getElementById('vlb-counter').textContent = `${vlbIndex + 1} / ${vidList.length}`;
    document.getElementById('vlb-prev').disabled = vlbIndex === 0;
    document.getElementById('vlb-next').disabled = vlbIndex === vidList.length - 1;
}
document.getElementById('vlb-close').addEventListener('click', fecharVidLightbox);
document.getElementById('vlb-prev').addEventListener('click', () => { if (vlbIndex > 0) { vlbIndex--; renderVidLightbox(); } });
document.getElementById('vlb-next').addEventListener('click', () => { if (vlbIndex < vidList.length-1) { vlbIndex++; renderVidLightbox(); } });
document.getElementById('vid-lightbox').addEventListener('click', function(e) { if (e.target === this) fecharVidLightbox(); });

let vlbTsX = 0;
document.getElementById('vid-lightbox').addEventListener('touchstart', e => { vlbTsX = e.changedTouches[0].clientX; }, { passive: true });
document.getElementById('vid-lightbox').addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - vlbTsX;
    if (Math.abs(dx) > 40) { if (dx<0 && vlbIndex<vidList.length-1){vlbIndex++;renderVidLightbox();} if(dx>0&&vlbIndex>0){vlbIndex--;renderVidLightbox();} }
});

// =============================================
// TECLAS GLOBAIS
// =============================================
document.addEventListener('keydown', e => {
    if (!document.getElementById('lightbox').classList.contains('hidden')) {
        if (e.key==='ArrowLeft'  && lbIndex>0)                           { lbIndex--;  renderLightbox(); }
        if (e.key==='ArrowRight' && lbIndex<carouselFotos.length-1)      { lbIndex++;  renderLightbox(); }
        if (e.key==='Escape') fecharLightbox();
    }
    if (!document.getElementById('vid-lightbox').classList.contains('hidden')) {
        if (e.key==='ArrowLeft'  && vlbIndex>0)              { vlbIndex--; renderVidLightbox(); }
        if (e.key==='ArrowRight' && vlbIndex<vidList.length-1){ vlbIndex++; renderVidLightbox(); }
        if (e.key==='Escape') fecharVidLightbox();
    }
});

// =============================================
// RESIZE
// =============================================
window.addEventListener('resize', () => {
    const spv = getSPV();
    if (spv !== slidesPerView) { slidesPerView = spv; buildDots('carousel-dots', carouselFotos.length, spv, i => { carouselIdx=i; updateCarousel(); }); carouselIdx=0; }
    updateCarousel();
    if (spv !== vidSPV) { vidSPV=spv; buildDots('vid-dots', vidList.length, spv, i => { vidIdx=i; updateVidCarousel(); }); vidIdx=0; }
    updateVidCarousel();
});

// =============================================
// ADMIN
// =============================================
let triggerClicks = 0;
document.getElementById('admin-trigger').addEventListener('click', () => { if (++triggerClicks>=3) { triggerClicks=0; abrirAdmin(); } });
function abrirAdmin() { document.getElementById('admin-overlay').classList.remove('hidden'); document.getElementById('admin-login').classList.remove('hidden'); document.getElementById('admin-painel').classList.add('hidden'); document.getElementById('admin-senha').value=''; document.getElementById('admin-erro').classList.add('hidden'); }
function fecharAdmin() { document.getElementById('admin-overlay').classList.add('hidden'); }
async function verificarSenha() {
    const val = document.getElementById('admin-senha').value;
    const btnEntrar = document.querySelector('#admin-login button');
    btnEntrar.disabled = true;

    try {
        const resp = await fetch('/api/verify-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: val }),
        });

        if (resp.ok) {
            sessionStorage.setItem('admin_session', '1');
            document.getElementById('admin-login').classList.add('hidden');
            document.getElementById('admin-painel').classList.remove('hidden');
            renderAdminListas();
        } else {
            document.getElementById('admin-erro').classList.remove('hidden');
        }
    } catch {
        document.getElementById('admin-erro').classList.remove('hidden');
    } finally {
        btnEntrar.disabled = false;
    }
}
// Enter no campo de senha
document.getElementById('admin-senha').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') verificarSenha();
});

// Fecha overlay ao clicar fora da caixa
document.getElementById('admin-overlay').addEventListener('click', function(e) {
    if (e.target === this) fecharAdmin();
});

function abrirAba(id) {
    document.querySelectorAll('.admin-aba').forEach(a=>a.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.getElementById(id).classList.remove('hidden');
    const idx=['aba-foto','aba-video','aba-data','aba-diario'].indexOf(id);
    document.querySelectorAll('.tab-btn')[idx].classList.add('active');
}

// Fotos
function lerBase64(input) { return new Promise((res,rej) => { const f=input.files[0]; if(!f){res(null);return;} const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=rej; r.readAsDataURL(f); }); }
async function adicionarFoto() {
    const u=document.getElementById('foto-url'), fi=document.getElementById('foto-file'), leg=document.getElementById('foto-legenda').value.trim();
    let src=u.value.trim(); if(!src&&fi.files[0]) src=await lerBase64(fi);
    if(!src){alert('Informe URL ou arquivo.');return;}
    const fs=getStorage('admin_fotos'); fs.push({src,legenda:leg,id:Date.now()}); setStorage('admin_fotos',fs);
    u.value=''; fi.value=''; document.getElementById('foto-legenda').value='';
    buildCarousel(); renderAdminFotos();
}
function renderAdminFotos() {
    const l=document.getElementById('admin-fotos-lista'), fs=getStorage('admin_fotos');
    l.innerHTML=fs.length?'':'<p style="color:#666;font-size:.85em">Nenhuma foto ainda.</p>';
    fs.forEach(f=>{const d=document.createElement('div');d.classList.add('admin-item');d.innerHTML=`<img src="${f.src}" alt="" onerror="this.style.display='none'"><span>${f.legenda||'(sem legenda)'}</span><button class="btn-del" onclick="removerFoto(${f.id})">🗑️</button>`;l.appendChild(d);});
}
function removerFoto(id){setStorage('admin_fotos',getStorage('admin_fotos').filter(f=>f.id!==id));buildCarousel();renderAdminFotos();}

// Vídeos
function adicionarVideo() {
    const src=document.getElementById('vid-url').value.trim(), leg=document.getElementById('vid-legenda').value.trim();
    if(!src){alert('Informe uma URL.');return;}
    const vs=getStorage('admin_videos'); vs.push({src,legenda:leg,id:Date.now()}); setStorage('admin_videos',vs);
    document.getElementById('vid-url').value=''; document.getElementById('vid-legenda').value='';
    buildVidCarousel(); renderAdminVideos();
}
function renderAdminVideos() {
    const l=document.getElementById('admin-videos-lista'), vs=getStorage('admin_videos');
    l.innerHTML=vs.length?'':'<p style="color:#666;font-size:.85em">Nenhum vídeo ainda.</p>';
    vs.forEach(v=>{const d=document.createElement('div');d.classList.add('admin-item');d.innerHTML=`<span>🎬 ${v.legenda||v.src.split('/').pop()}</span><button class="btn-del" onclick="removerVideo(${v.id})">🗑️</button>`;l.appendChild(d);});
}
function removerVideo(id){setStorage('admin_videos',getStorage('admin_videos').filter(v=>v.id!==id));buildVidCarousel();renderAdminVideos();}

// Datas
function adicionarData() {
    const emoji=document.getElementById('data-emoji').value.trim()||'📅',titulo=document.getElementById('data-titulo').value.trim(),data=document.getElementById('data-data').value.trim(),desc=document.getElementById('data-desc').value.trim();
    if(!titulo||!data){alert('Preencha título e data.');return;}
    const ds=getStorage('admin_datas'); ds.push({emoji,titulo,data,desc,id:Date.now()}); setStorage('admin_datas',ds);
    ['data-emoji','data-titulo','data-data','data-desc'].forEach(id=>document.getElementById(id).value='');
    renderDatas(); renderAdminDatas();
}
function renderDatas() {
    const g=document.getElementById('datas-grid'); g.querySelectorAll('.data-card-dinamico').forEach(e=>e.remove());
    getStorage('admin_datas').forEach(d=>{const c=document.createElement('div');c.classList.add('data-card','data-card-dinamico');c.innerHTML=`<div class="data-emoji">${d.emoji}</div><div class="data-info"><span class="data-titulo">${d.titulo}</span><span class="data-data">${d.data}</span><span class="data-desc">${d.desc}</span></div>`;g.appendChild(c);});
}
function renderAdminDatas() {
    const l=document.getElementById('admin-datas-lista'),ds=getStorage('admin_datas');
    l.innerHTML=ds.length?'':'<p style="color:#666;font-size:.85em">Nenhuma data ainda.</p>';
    ds.forEach(d=>{const div=document.createElement('div');div.classList.add('admin-item');div.innerHTML=`<span>${d.emoji} <strong>${d.titulo}</strong> — ${d.data}</span><button class="btn-del" onclick="removerData(${d.id})">🗑️</button>`;l.appendChild(div);});
}
function removerData(id){setStorage('admin_datas',getStorage('admin_datas').filter(d=>d.id!==id));renderDatas();renderAdminDatas();}

// Diário
async function adicionarEntradaDiario() {
    const di=document.getElementById('diario-data-input').value.trim(),msg=document.getElementById('diario-msg-input').value.trim(),fu=document.getElementById('diario-foto-url').value.trim(),ff=document.getElementById('diario-foto-file');
    if(!di||!msg){alert('Preencha data e mensagem.');return;}
    let foto=fu; if(!foto&&ff.files[0]) foto=await lerBase64(ff);
    const es=getStorage('admin_diario'); es.unshift({data:di,msg,foto:foto||null,id:Date.now()}); setStorage('admin_diario',es);
    document.getElementById('diario-data-input').value=''; document.getElementById('diario-msg-input').value=''; document.getElementById('diario-foto-url').value=''; ff.value='';
    renderDiario(); renderAdminDiario();
}
function renderDiario() {
    const lista=document.getElementById('diario-lista'),es=getStorage('admin_diario'),vazio=document.getElementById('diario-vazio');
    lista.querySelectorAll('.diario-entrada').forEach(e=>e.remove());
    if(!es.length){if(vazio)vazio.style.display='';return;} if(vazio)vazio.style.display='none';
    es.forEach(e=>{const a=document.createElement('article');a.classList.add('diario-entrada');a.innerHTML=`<div class="diario-data">${e.data}</div><div class="diario-conteudo">${e.foto?`<img src="${e.foto}" alt="Foto" class="diario-foto" onerror="this.style.display='none'">`:''}<p class="diario-msg">${e.msg}</p></div>`;lista.appendChild(a);});
}
function renderAdminDiario() {
    const l=document.getElementById('admin-diario-lista'),es=getStorage('admin_diario');
    l.innerHTML=es.length?'':'<p style="color:#666;font-size:.85em">Nenhuma memória ainda.</p>';
    es.forEach(e=>{const d=document.createElement('div');d.classList.add('admin-item');d.innerHTML=`<span><strong>${e.data}</strong><br>${e.msg.substring(0,60)}${e.msg.length>60?'...':''}</span><button class="btn-del" onclick="removerEntradaDiario(${e.id})">🗑️</button>`;l.appendChild(d);});
}
function removerEntradaDiario(id){setStorage('admin_diario',getStorage('admin_diario').filter(e=>e.id!==id));renderDiario();renderAdminDiario();}
function renderAdminListas(){renderAdminFotos();renderAdminVideos();renderAdminDatas();renderAdminDiario();}

// =============================================
// INIT
// =============================================
window.addEventListener('load', () => {
    buildCarousel();
    buildVidCarousel();
    renderDatas();
    renderDiario();
});

// ===== ESTRELAS DE FUNDO =====
(function() {
    const container = document.getElementById('stars');
    if (!container) return;
    for (let i = 0; i < 120; i++) {
        const s = document.createElement('div');
        s.classList.add('star');
        const size = Math.random() * 2.5 + 0.5;
        s.style.cssText = `
            width:${size}px;height:${size}px;
            top:${Math.random()*100}%;left:${Math.random()*100}%;
            animation-duration:${Math.random()*4+2}s;
            animation-delay:${Math.random()*4}s;
        `;
        container.appendChild(s);
    }
})();
