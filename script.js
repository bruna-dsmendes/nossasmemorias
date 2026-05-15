// =============================================
// CONFIGURAÇÕES — altere aqui
// =============================================
const DATA_INICIO  = new Date('2024-05-30T00:00:00'); // ✏️ Data do relacionamento


// =============================================
// TELA DE ABERTURA
// =============================================
document.getElementById('btn-abrir').addEventListener('click', function () {
    document.getElementById('envelope').classList.add('fechado');
    const music = document.getElementById('bg-music');
    if (music) { music.volume = 0.4; music.play().catch(() => {}); }
});

// =============================================
// MENU HAMBURGUER
// =============================================
const menuToggle = document.getElementById('menu-toggle');
const menuLinks  = document.getElementById('menu-links');

menuToggle.addEventListener('click', () => menuLinks.classList.toggle('aberto'));
menuLinks.querySelectorAll('a').forEach(l => l.addEventListener('click', () => menuLinks.classList.remove('aberto')));

// =============================================
// CONTADOR DE TEMPO JUNTOS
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
        `💑 Juntos há <strong>${anos} ano${anos !== 1 ? 's' : ''}</strong>, ` +
        `<strong>${meses} ${meses !== 1 ? 'meses' : 'mês'}</strong>, ` +
        `<strong>${dias} dia${dias !== 1 ? 's' : ''}</strong>, ` +
        `${horas}h ${mins}m ${segs}s ❤️`;
}
atualizarContador();
setInterval(atualizarContador, 1000);

// =============================================
// CORAÇÕES FLUTUANTES
// =============================================
const MAX_CORACOES = 20;
function createHeart() {
    if (document.querySelectorAll('.heart').length >= MAX_CORACOES) return;
    const h = document.createElement('div');
    h.classList.add('heart');
    h.innerHTML = ['❤️','🩷','💕','💗'][Math.floor(Math.random() * 4)];
    h.style.left = Math.random() * 97 + 'vw';
    h.style.animationDuration = (Math.random() * 3 + 3) + 's';
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 6500);
}
setInterval(createHeart, 500);

// =============================================
// ADMIN — acesso secreto
// =============================================
let triggerClicks = 0;
document.getElementById('admin-trigger').addEventListener('click', function () {
    triggerClicks++;
    if (triggerClicks >= 3) {
        triggerClicks = 0;
        abrirAdmin();
    }
});

function abrirAdmin() {
    document.getElementById('admin-overlay').classList.remove('hidden');
    document.getElementById('admin-login').classList.remove('hidden');
    document.getElementById('admin-painel').classList.add('hidden');
    document.getElementById('admin-senha').value = '';
    document.getElementById('admin-erro').classList.add('hidden');
}

function fecharAdmin() {
    document.getElementById('admin-overlay').classList.add('hidden');
}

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

// =============================================
// ABAS DO PAINEL
// =============================================
function abrirAba(id) {
    document.querySelectorAll('.admin-aba').forEach(a => a.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.remove('hidden');
    const idx = ['aba-foto','aba-data','aba-diario'].indexOf(id);
    document.querySelectorAll('.tab-btn')[idx].classList.add('active');
}

// =============================================
// STORAGE — helpers
// =============================================
function getStorage(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
}
function setStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// =============================================
// FOTOS — adicionar / renderizar
// =============================================
function lerArquivoComoBase64(input) {
    return new Promise((resolve, reject) => {
        const file = input.files[0];
        if (!file) { resolve(null); return; }
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function adicionarFoto() {
    const urlInput  = document.getElementById('foto-url');
    const fileInput = document.getElementById('foto-file');
    const legenda   = document.getElementById('foto-legenda').value.trim();

    let src = urlInput.value.trim();

    if (!src && fileInput.files[0]) {
        src = await lerArquivoComoBase64(fileInput);
    }

    if (!src) { alert('Informe uma URL ou selecione um arquivo.'); return; }

    const fotos = getStorage('admin_fotos');
    fotos.push({ src, legenda, id: Date.now() });
    setStorage('admin_fotos', fotos);

    urlInput.value = '';
    fileInput.value = '';
    document.getElementById('foto-legenda').value = '';

    renderFotos();
    renderAdminFotos();
}

function renderFotos() {
    const grid  = document.getElementById('photo-grid');
    const fotos = getStorage('admin_fotos');

    // Remove fotos dinâmicas antigas
    grid.querySelectorAll('.foto-dinamica').forEach(el => el.remove());

    fotos.forEach(f => {
        const img = document.createElement('img');
        img.src   = f.src;
        img.alt   = f.legenda || 'Foto casal';
        img.title = f.legenda || '';
        img.classList.add('foto-dinamica');
        img.onerror = () => img.style.display = 'none';
        grid.appendChild(img);
    });
}

function renderAdminFotos() {
    const lista = document.getElementById('admin-fotos-lista');
    const fotos = getStorage('admin_fotos');
    lista.innerHTML = fotos.length ? '' : '<p style="color:#ccc;font-size:0.85em">Nenhuma foto adicionada ainda.</p>';
    fotos.forEach(f => {
        const div = document.createElement('div');
        div.classList.add('admin-item');
        div.innerHTML = `
            <img src="${f.src}" alt="thumb" onerror="this.style.display='none'">
            <span>${f.legenda || '(sem legenda)'}</span>
            <button class="btn-del" onclick="removerFoto(${f.id})">🗑️</button>
        `;
        lista.appendChild(div);
    });
}

function removerFoto(id) {
    const fotos = getStorage('admin_fotos').filter(f => f.id !== id);
    setStorage('admin_fotos', fotos);
    renderFotos();
    renderAdminFotos();
}

// =============================================
// DATAS — adicionar / renderizar
// =============================================
function adicionarData() {
    const emoji  = document.getElementById('data-emoji').value.trim()  || '📅';
    const titulo = document.getElementById('data-titulo').value.trim();
    const data   = document.getElementById('data-data').value.trim();
    const desc   = document.getElementById('data-desc').value.trim();

    if (!titulo || !data) { alert('Preencha pelo menos o título e a data.'); return; }

    const datas = getStorage('admin_datas');
    datas.push({ emoji, titulo, data, desc, id: Date.now() });
    setStorage('admin_datas', datas);

    document.getElementById('data-emoji').value = '';
    document.getElementById('data-titulo').value = '';
    document.getElementById('data-data').value = '';
    document.getElementById('data-desc').value = '';

    renderDatas();
    renderAdminDatas();
}

function renderDatas() {
    const grid  = document.getElementById('datas-grid');
    const datas = getStorage('admin_datas');

    grid.querySelectorAll('.data-card-dinamico').forEach(el => el.remove());

    datas.forEach(d => {
        const card = document.createElement('div');
        card.classList.add('data-card', 'data-card-dinamico');
        card.innerHTML = `
            <div class="data-emoji">${d.emoji}</div>
            <div class="data-info">
                <span class="data-titulo">${d.titulo}</span>
                <span class="data-data">${d.data}</span>
                <span class="data-desc">${d.desc}</span>
            </div>
        `;
        grid.appendChild(card);
    });
}

function renderAdminDatas() {
    const lista = document.getElementById('admin-datas-lista');
    const datas = getStorage('admin_datas');
    lista.innerHTML = datas.length ? '' : '<p style="color:#ccc;font-size:0.85em">Nenhuma data adicionada ainda.</p>';
    datas.forEach(d => {
        const div = document.createElement('div');
        div.classList.add('admin-item');
        div.innerHTML = `
            <span>${d.emoji} <strong>${d.titulo}</strong> — ${d.data}</span>
            <button class="btn-del" onclick="removerData(${d.id})">🗑️</button>
        `;
        lista.appendChild(div);
    });
}

function removerData(id) {
    const datas = getStorage('admin_datas').filter(d => d.id !== id);
    setStorage('admin_datas', datas);
    renderDatas();
    renderAdminDatas();
}

// =============================================
// DIÁRIO — adicionar / renderizar
// =============================================
async function adicionarEntradaDiario() {
    const dataInput  = document.getElementById('diario-data-input').value.trim();
    const msg        = document.getElementById('diario-msg-input').value.trim();
    const fotoUrl    = document.getElementById('diario-foto-url').value.trim();
    const fotoFile   = document.getElementById('diario-foto-file');

    if (!dataInput || !msg) { alert('Preencha a data e a mensagem.'); return; }

    let foto = fotoUrl;
    if (!foto && fotoFile.files[0]) {
        foto = await lerArquivoComoBase64(fotoFile);
    }

    const entradas = getStorage('admin_diario');
    entradas.unshift({ data: dataInput, msg, foto: foto || null, id: Date.now() });
    setStorage('admin_diario', entradas);

    document.getElementById('diario-data-input').value = '';
    document.getElementById('diario-msg-input').value  = '';
    document.getElementById('diario-foto-url').value   = '';
    fotoFile.value = '';

    renderDiario();
    renderAdminDiario();
}

function renderDiario() {
    const lista    = document.getElementById('diario-lista');
    const entradas = getStorage('admin_diario');
    const vazio    = document.getElementById('diario-vazio');

    lista.querySelectorAll('.diario-entrada').forEach(el => el.remove());

    if (entradas.length === 0) {
        if (vazio) vazio.style.display = '';
        return;
    }
    if (vazio) vazio.style.display = 'none';

    entradas.forEach(e => {
        const art = document.createElement('article');
        art.classList.add('diario-entrada');
        art.innerHTML = `
            <div class="diario-data">${e.data}</div>
            <div class="diario-conteudo">
                ${e.foto ? `<img src="${e.foto}" alt="Foto da memória" class="diario-foto" onerror="this.style.display='none'">` : ''}
                <p class="diario-msg">${e.msg}</p>
            </div>
        `;
        lista.appendChild(art);
    });
}

function renderAdminDiario() {
    const lista    = document.getElementById('admin-diario-lista');
    const entradas = getStorage('admin_diario');
    lista.innerHTML = entradas.length ? '' : '<p style="color:#ccc;font-size:0.85em">Nenhuma memória adicionada ainda.</p>';
    entradas.forEach(e => {
        const div = document.createElement('div');
        div.classList.add('admin-item');
        div.innerHTML = `
            <span><strong>${e.data}</strong><br>${e.msg.substring(0, 60)}${e.msg.length > 60 ? '...' : ''}</span>
            <button class="btn-del" onclick="removerEntradaDiario(${e.id})">🗑️</button>
        `;
        lista.appendChild(div);
    });
}

function removerEntradaDiario(id) {
    const entradas = getStorage('admin_diario').filter(e => e.id !== id);
    setStorage('admin_diario', entradas);
    renderDiario();
    renderAdminDiario();
}

function renderAdminListas() {
    renderAdminFotos();
    renderAdminDatas();
    renderAdminDiario();
}

// =============================================
// INICIALIZAÇÃO — carrega dados salvos
// =============================================
renderFotos();
renderDatas();
renderDiario();
