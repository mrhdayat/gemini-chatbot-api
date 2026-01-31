mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas-bg'), alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
const geo = new THREE.BufferGeometry();
const pos = new Float32Array(5000);
for(let i=0; i<5000; i++) pos[i] = (Math.random() - 0.5) * 12;
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const mesh = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.007, color: '#475569' }));
scene.add(mesh);
camera.position.z = 3;
function animate() { requestAnimationFrame(animate); mesh.rotation.y += 0.0004; mesh.rotation.x += 0.0001; renderer.render(scene, camera); }
animate();

function bootApp() {
    gsap.to("#landing", { duration: 1.5, opacity: 0, scale: 1.1, ease: "power4.in", onComplete: () => {
        document.getElementById('landing').style.display = 'none';
        const main = document.getElementById('console');
        main.classList.remove('hidden');
        gsap.to(main, { duration: 1.5, opacity: 1, scale: 1, ease: "power4.out" });
        initApp();
    }});
}

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sessionList = document.getElementById('session-list');
const typingInd = document.getElementById('typing-ind');

let sessions = JSON.parse(localStorage.getItem('celeste_v5_pro_final')) || [];
let activeId = null;
let chart = null;

function initApp() {
    if (sessions.length === 0) createNewSession();
    else loadSession(sessions[0].id);
    renderSidebar();
}

function createNewSession() {
    const id = Date.now();
    sessions.unshift({ id, title: "Sesi Baru", history: [], assets: [] });
    save(); loadSession(id); renderSidebar();
}

function loadSession(id) {
    activeId = id;
    const s = sessions.find(x => x.id === id);
    document.getElementById('chat-title').innerText = `SESSION: ${s.title.toUpperCase()}`;
    chatBox.innerHTML = '';
    s.history.forEach(m => appendMessage(m.role, m.text, null, false));
    renderGallery(s.assets);
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    const s = sessions.find(x => x.id === activeId);
    appendMessage('user', text);
    s.history.push({ role: 'user', text });
    userInput.value = '';
    typingInd.classList.remove('hidden');

    if (s.history.length === 1) { 
        s.title = text.substring(0, 15) + ".."; 
        renderSidebar(); 
    }

    const start = performance.now();
    const loadId = 'bot-' + Date.now();
    appendMessage('model', `<div class="flex gap-2 p-1"><div class="dot-loader"></div><div class="dot-loader"></div><div class="dot-loader"></div></div>`, loadId);

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversation: s.history, persona: document.getElementById('persona-select').value })
        });
        const data = await res.json();
        const latency = ((performance.now() - start) / 1000).toFixed(1);
        document.getElementById('latency-val').innerText = latency + 's';
        document.getElementById('current-provider').innerText = `[via ${data.provider}]`;

        const el = document.getElementById(loadId);
        if (data.result) {
            s.history.push({ role: 'model', text: data.result });
            save(); el.innerHTML = '';
            typeWriter(el, data.result);
        }
    } catch { 
        document.getElementById(loadId).innerText = "CONNECTION_STALL: RETRYING SYSTEM LINK..."; 
    } finally { 
        typingInd.classList.add('hidden'); 
    }
});

function appendMessage(role, content, id = null, anim = true) {
    const isUser = role === 'user';
    const div = document.createElement('div');
    div.className = `flex ${isUser ? 'justify-end' : 'justify-start'} mb-8 ${anim ? 'animate-pop' : ''}`;
    div.innerHTML = `
        <div class="group relative px-7 py-4 rounded-[2.2rem] text-sm leading-relaxed shadow-xl ${
            isUser ? 'bg-slate-700 text-white rounded-br-none font-medium' : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-bl-none'
        }" id="${id || ''}">${isUser ? content : marked.parse(content)}
        ${!isUser && !id ? `
            <div class="absolute -bottom-6 left-4 flex gap-4 opacity-0 group-hover:opacity-100 transition-all bg-slate-950/80 px-3 py-1 rounded-full border border-slate-800">
                <button onclick="copyMsg(this)" class="text-[9px] font-bold text-slate-500 hover:text-white uppercase"><i class="fa-regular fa-copy mr-1"></i> Copy</button>
                <button onclick="speakMsg(this)" class="text-[9px] font-bold text-slate-500 hover:text-white uppercase speak-btn"><i class="fa-solid fa-volume-high mr-1"></i> Speak</button>
                <button onclick="stopAllSpeech()" class="text-[9px] font-bold text-red-400 hover:text-red-300 uppercase hidden stop-btn"><i class="fa-solid fa-stop mr-1"></i> Stop</button>
            </div>` : ''}
        </div>
    `;
    chatBox.appendChild(div);
    chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: 'smooth' });
    if(!id) postProcess(div, content);
}

function typeWriter(el, text) {
    let i = 0;
    const clean = text.replace(/[*#]/g, '');
    function typing() {
        if (i < clean.length) {
            el.innerHTML += clean.charAt(i); i++;
            setTimeout(typing, 4);
            chatBox.scrollTop = chatBox.scrollHeight;
        } else {
            el.innerHTML = marked.parse(text);
            postProcess(el, text);
        }
    }
    typing();
}

function postProcess(el, raw) {
    renderMathInElement(el, { delimiters: [{left: "$$", right: "$$", display: true}, {left: "$", right: "$", display: false}] });
    if (raw.includes('graph') || raw.includes('sequenceDiagram') || raw.includes('flowchart')) {
        const regex = /(?:graph|flowchart|sequenceDiagram|classDiagram|stateDiagram-v2|erDiagram|gantt|pie|gitGraph)[\s\S]*?(?=\n\n|$|```)/;
        const match = raw.match(regex);
        if (match) {
            const chartDiv = document.createElement('div');
            chartDiv.className = 'mermaid mt-4 text-center';
            chartDiv.textContent = match[0].replace(/```mermaid|```/g, "").trim();
            el.appendChild(chartDiv);
            setTimeout(() => { try { mermaid.run({ nodes: [chartDiv] }); } catch (e) {} }, 100);
        }
    }
    el.querySelectorAll('pre code').forEach(b => hljs.highlightElement(b));
}

function copyMsg(btn) {
    const text = btn.closest('.group').innerText.replace(/Copy|Speak|Stop/g, '').trim();
    navigator.clipboard.writeText(text);
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-check text-green-500 mr-1"></i> Copied';
    setTimeout(() => btn.innerHTML = original, 2000);
}

function speakMsg(btn) {
    stopAllSpeech();
    const group = btn.closest('.group');
    const text = group.innerText.replace(/Copy|Speak|Stop/g, '').trim();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    const stopBtn = group.querySelector('.stop-btn');
    const speakBtn = group.querySelector('.speak-btn');
    const globalStopBtn = document.getElementById('global-stop-btn');

    u.onstart = () => { 
        stopBtn.classList.remove('hidden'); 
        speakBtn.classList.add('hidden'); 
        if(globalStopBtn) globalStopBtn.classList.remove('hidden');
    };
    u.onend = () => { 
        stopBtn.classList.add('hidden'); 
        speakBtn.classList.remove('hidden'); 
        if(globalStopBtn) globalStopBtn.classList.add('hidden');
    };
    u.onerror = () => stopAllSpeech();
    speechSynthesis.speak(u);
}

function stopAllSpeech() {
    speechSynthesis.cancel();
    document.querySelectorAll('.stop-btn').forEach(b => b.classList.add('hidden'));
    document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('hidden'));
    const globalStopBtn = document.getElementById('global-stop-btn');
    if(globalStopBtn) globalStopBtn.classList.add('hidden');
}

function renderSidebar() {
    sessionList.innerHTML = '';
    sessions.forEach(s => {
        const active = s.id === activeId ? 'bg-slate-700 text-white shadow-lg border-slate-600' : 'text-slate-500 hover:bg-slate-900 border-transparent';
        sessionList.innerHTML += `
            <div class="group relative border-2 rounded-2xl mb-2 transition-all">
                <div onclick="loadSession(${s.id})" class="p-4 cursor-pointer text-[10px] font-black uppercase truncate ${active} rounded-2xl">${s.title}</div>
                <button onclick="deleteSession(${s.id})" class="absolute right-2 top-3.5 text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"><i class="fa-solid fa-trash-can text-xs"></i></button>
            </div>`;
    });
}

function deleteSession(id) {
    if(confirm('Hapus sesi intelijen ini?')) {
        sessions = sessions.filter(s => s.id !== id);
        save(); initApp();
    }
}

function save() { localStorage.setItem('celeste_v5_pro_final', JSON.stringify(sessions)); }

function triggerMulti() { document.getElementById('file-hidden').click(); }
document.getElementById('file-hidden').onchange = async (e) => {
    const file = e.target.files[0]; if(!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('prompt', 'Identifikasi dan jelaskan elemen teknis dalam file ini.');

    appendMessage('user', `📎 System Upload: ${file.name} (Processing Binary...)`);
    typingInd.classList.remove('hidden');

    try {
        const res = await fetch('/api/multimodal', { method: 'POST', body: formData });
        const data = await res.json();
        const session = sessions.find(x => x.id === activeId);
        
        if (file.type.startsWith('image')) {
            const reader = new FileReader();
            reader.onload = (ev) => { 
                session.assets.unshift(ev.target.result); 
                renderGallery(session.assets); 
                save(); 
            };
            reader.readAsDataURL(file);
        }
        appendMessage('model', data.result);
    } catch (err) {
        appendMessage('model', `CRITICAL_FAILURE: Multimodal Gateway Unreachable.`);
    } finally {
        typingInd.classList.add('hidden');
        e.target.value = '';
    }
};

function renderGallery(assets) {
    const gal = document.getElementById('asset-gallery'); gal.innerHTML = '';
    assets.slice(0, 6).forEach(src => {
        const img = document.createElement('img');
        img.src = src; img.className = "w-full h-12 object-cover rounded-lg border border-slate-800 opacity-60 hover:opacity-100 transition-all cursor-pointer shadow-lg";
        img.onclick = () => window.open(src); gal.appendChild(img);
    });
}

function openAnalytics() {
    document.getElementById('modal-analytics').classList.remove('hidden');
    const ctx = document.getElementById('activity-chart').getContext('2d');
    const labels = sessions.slice(0, 7).reverse().map(s => s.title.substring(0, 8));
    const dataPoints = sessions.slice(0, 7).reverse().map(s => s.history.length);
    if(chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets: [{ label: 'Chat Density', data: dataPoints, borderColor: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.1)', tension: 0.4, fill: true, pointBackgroundColor: '#fff' }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#475569' } }, x: { grid: { display: false }, ticks: { color: '#475569' } } } }
    });
    const totalChars = sessions.reduce((acc, s) => acc + s.history.reduce((a, m) => a + m.text.length, 0), 0);
    document.getElementById('token-val').innerText = Math.round(totalChars / 4.2);
}

function closeAnalytics() { document.getElementById('modal-analytics').classList.add('hidden'); }
function exportChat() {
    const s = sessions.find(x => x.id === activeId);
    const data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(s, null, 2));
    const a = document.createElement('a'); a.href = data; a.download = `celeste_export_${s.title}.json`; a.click();
}
function globalReset() { if(confirm('Factory Reset: Wipe all local data?')) { localStorage.clear(); location.reload(); } }

document.getElementById('mic-btn').onclick = () => {
    const r = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    r.lang = 'id-ID'; r.start();
    r.onresult = (e) => { userInput.value = e.results[0][0].transcript; };
};

bootApp();