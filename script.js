document.addEventListener('DOMContentLoaded', () => {
    console.log("Terminal NC inicializado.");

    // MIGRATION / INITIALIZATION
    let characters = [];
    try {
        const stored = localStorage.getItem('cp2020_db');
        if (stored) {
            characters = JSON.parse(stored);
            if (!Array.isArray(characters)) characters = [];
        }
    } catch (e) {
        console.error("Erro ao carregar banco de dados:", e);
        characters = [];
    }

    const dashboard = document.getElementById('dashboard');
    const charSheet = document.getElementById('char-sheet');
    const charList = document.getElementById('char-list');

    function renderDashboard() {
        console.log("Renderizando dashboard...");
        dashboard.style.display = 'block';
        charSheet.style.display = 'none';
        charList.innerHTML = '';

        if (characters.length === 0) {
            charList.innerHTML = '<p style="grid-column: 1/-1; opacity: 0.5;">NENHUM OPERATIVO REGISTRADO NO SISTEMA.</p>';
        }

        characters.forEach(char => {
            const card = document.createElement('div');
            card.className = 'char-card';
            card.innerHTML = `
                ${char.image ? `<img src="${char.image}" class="card-img">` : '<div class="card-img" style="display:flex;align-items:center;justify-content:center;color:#444;background:#111">SEM FOTO</div>'}
                <h3>${char.name || 'SEM NOME'}</h3>
                <p>${char.role || 'Papel não definido'}</p>
                <div class="card-actions">
                    <button class="add-row-btn" data-id="${char.id}">ABRIR</button>
                    <button class="add-row-btn danger-btn" data-delete-id="${char.id}" style="color:var(--red);border-color:var(--red)">EXCLUIR</button>
                </div>
            `;
            // Use event delegation for buttons inside cards
            card.querySelector('[data-id]').onclick = (e) => { e.stopPropagation(); openChar(char.id); };
            card.querySelector('[data-delete-id]').onclick = (e) => { e.stopPropagation(); deleteChar(char.id); };
            card.onclick = () => openChar(char.id);
            
            charList.appendChild(card);
        });
    }

    function openChar(id) {
        console.log("Abrindo operativo:", id);
        currentCharId = id;
        const char = characters.find(c => c.id === id);
        if (!char) return;

        try {
            loadCharacterData(char);
            dashboard.style.display = 'none';
            charSheet.style.display = 'block';
            window.scrollTo(0,0);
        } catch (e) {
            console.error("Erro ao carregar dados do personagem:", e);
            alert("ERRO CRÍTICO AO CARREGAR ARQUIVO DO PERSONAGEM.");
        }
    }

    function deleteChar(id) {
        if (confirm('DELETAR ESTE OPERATIVO PERMANENTEMENTE?')) {
            characters = characters.filter(c => c.id !== id);
            saveToDB();
            renderDashboard();
        }
    }

    document.getElementById('new-char-btn').onclick = () => {
        console.log("Criando novo operativo...");
        const newChar = {
            id: Date.now().toString(),
            name: 'NOVO OPERATIVO',
            role: 'solo',
            stats: {},
            skills: {},
            armor: {},
            hp: {},
            cyberware: [],
            weapons: [],
            gear: [],
            image: null,
            lifepath: '',
            deck: ''
        };
        characters.push(newChar);
        saveToDB();
        openChar(newChar.id);
    };

    document.getElementById('back-to-dash').onclick = () => {
        saveCurrentCharacter();
        renderDashboard();
    };

    // --- DATA HANDLING ---
    function saveToDB() {
        localStorage.setItem('cp2020_db', JSON.stringify(characters));
    }

    function saveCurrentCharacter() {
        if (!currentCharId) return;
        const charIndex = characters.findIndex(c => c.id === currentCharId);
        if (charIndex === -1) return;

        console.log("Sincronizando dados...");
        const char = characters[charIndex];
        char.name = document.getElementById('char-name').value;
        char.role = document.getElementById('char-role').value;
        char.pts = document.getElementById('char-pts').value;
        char.lifepath = document.getElementById('lifepath-text').value;
        char.deck = document.getElementById('deck-data').value;
        char.rep = document.getElementById('char-rep').value;
        char.hum = document.getElementById('char-hum').value;
        char.btm = document.getElementById('stat-btm').value;

        // Stats
        document.querySelectorAll('.stat-input').forEach(input => {
            char.stats[input.id] = input.value;
        });

        // Skills
        document.querySelectorAll('.skill-group input').forEach(input => {
            char.skills[input.id] = input.value;
        });

        // Armor
        document.querySelectorAll('.armor-grid input').forEach(input => {
            char.armor[input.id] = input.value;
        });

        // HP
        document.querySelectorAll('.hp-box input').forEach(input => {
            char.hp[input.id] = input.checked;
        });

        // Cyberware
        char.cyberware = Array.from(document.querySelectorAll('#cyberware-list tr')).map(row => {
            const inputs = row.querySelectorAll('input');
            return {
                type: inputs[0].value,
                ph: inputs[1].value,
                price: inputs[2].value
            };
        });

        saveToDB();
    }

    function loadCharacterData(char) {
        document.getElementById('char-name').value = char.name || '';
        document.getElementById('char-role').value = char.role || 'solo';
        document.getElementById('char-pts').value = char.pts || 0;
        document.getElementById('lifepath-text').value = char.lifepath || '';
        document.getElementById('deck-data').value = char.deck || '';
        document.getElementById('char-rep').value = char.rep || 0;
        document.getElementById('char-hum').value = char.hum || 0;
        document.getElementById('stat-btm').value = char.btm || 0;

        const preview = document.getElementById('image-preview');
        preview.innerHTML = char.image ? `<img src="${char.image}">` : '<span>SEM IMAGEM</span>';

        // Stats
        Object.entries(char.stats || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });

        // Skills
        Object.entries(char.skills || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });

        // Armor
        Object.entries(char.armor || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });

        // HP
        Object.entries(char.hp || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.checked = val;
        });

        // Cyberware
        const cyberList = document.getElementById('cyberware-list');
        cyberList.innerHTML = '';
        (char.cyberware || []).forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="text" value="${item.type || ''}"></td>
                <td><input type="number" value="${item.ph || 0}"></td>
                <td><input type="number" value="${item.price || 0}"></td>
            `;
            cyberList.appendChild(row);
        });

        updateDerivedStats();
    }

    // --- TAB SYSTEM ---
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.onclick = () => {
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(target).classList.add('active');
        };
    });

    // --- IMAGE UPLOAD ---
    const imageInput = document.getElementById('char-image-input');
    imageInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const base64 = event.target.result;
                const char = characters.find(c => c.id === currentCharId);
                if (char) {
                    char.image = base64;
                    document.getElementById('image-preview').innerHTML = `<img src="${base64}">`;
                    saveToDB();
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // --- CALCULATIONS ---
    function updateDerivedStats() {
        const maEl = document.getElementById('stat-ma');
        const bodyEl = document.getElementById('stat-body');
        if (!maEl || !bodyEl) return;
        
        const ma = parseInt(maEl.value) || 0;
        const body = parseInt(bodyEl.value) || 0;
        
        const jump = document.getElementById('derived-jump');
        const run = document.getElementById('derived-run');
        const lift = document.getElementById('derived-lift');
        
        if (jump) jump.innerText = (ma / 4).toFixed(1);
        if (run) run.innerText = ma * 3;
        if (lift) lift.innerText = body * 40;
    }
    document.querySelectorAll('.stat-input').forEach(i => i.oninput = updateDerivedStats);

    // --- ADD ROW BUTTONS ---
    document.querySelectorAll('.add-row-btn[data-target]').forEach(btn => {
        btn.onclick = () => {
            const targetId = btn.dataset.target;
            const tbody = document.getElementById(targetId);
            const row = document.createElement('tr');
            if (targetId === 'cyberware-list') {
                row.innerHTML = `<td><input type="text"></td><td><input type="number" value="0"></td><td><input type="number" value="0"></td>`;
            } else if (targetId === 'weapons-list') {
                row.innerHTML = `<td><input type="text"></td><td><input type="text"></td><td><input type="number" value="1"></td>`;
            } else if (targetId === 'gear-list') {
                row.innerHTML = `<td><input type="text"></td><td><input type="number" value="0"></td>`;
            }
            tbody.appendChild(row);
        };
    });

    const saveBtn = document.getElementById('save-char-btn');
    if (saveBtn) {
        saveBtn.onclick = () => {
            saveCurrentCharacter();
            alert('OPERATIVO SINCRONIZADO COM O TERMINAL.');
        };
    }

    // INITIALIZE
    renderDashboard();
});

