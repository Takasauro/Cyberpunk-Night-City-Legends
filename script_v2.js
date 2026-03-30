// Variável global para rastrear a parte do corpo selecionada para cibernéticas
window.currentSelectedBodyPart = null;

document.addEventListener('DOMContentLoaded', () => {
    console.log("Terminal NC V2 inicializado.");

    let selectedCyberwareId = null;

    function showCyberwareDetails(cyberware) {
        const descriptionEl = document.getElementById('cyberware-description');
        if (!descriptionEl || !cyberware) return;

        const ph = parseHumanityCost(cyberware.humanityCost);
        const effectsHtml = formatCyberwareEffects(cyberware.effects);

        descriptionEl.innerHTML = `
            <div style="font-size: 0.95rem;">
                <strong>${cyberware.name}</strong><br>
                <em>${cyberware.description || 'Sem descrição'}</em><br>
                <span><strong>Preço:</strong> ${cyberware.price || '0'} €$</span><br>
                <span><strong>PH:</strong> ${ph}</span><br>
                <span><strong>Efeitos:</strong></span><br>
                <div style="margin-left: 10px;">${effectsHtml}</div>
            </div>
        `;
        descriptionEl.style.display = 'block';
        descriptionEl.style.opacity = '1';

        selectedCyberwareId = cyberware.id || null;
    }

    function clearCyberwareDetails() {
        const descriptionEl = document.getElementById('cyberware-description');
        if (!descriptionEl) return;
        descriptionEl.innerHTML = '';
        descriptionEl.style.display = 'none';
        selectedCyberwareId = null;
    }

    function formatCyberwareEffects(effects = {}) {
        if (!effects || Object.keys(effects).length === 0) {
            return '<span style="color: #aaa;">(sem bônus mecânicos)</span>';
        }

        const parts = [];
        if (effects.stats) {
            const statsText = Object.entries(effects.stats).map(([stat, val]) => `${stat.replace('stat-', '').toUpperCase()}: ${val > 0 ? '+' : ''}${val}`).join(', ');
            parts.push(`<div><strong>Stats:</strong> ${statsText}</div>`);
        }
        if (effects.skills) {
            const skillsText = Object.entries(effects.skills).map(([skill, val]) => `${skill.replace('skill-', '').toUpperCase()}: ${val > 0 ? '+' : ''}${val}`).join(', ');
            parts.push(`<div><strong>Skills:</strong> ${skillsText}</div>`);
        }
        if (effects.armor != null) {
            parts.push(`<div><strong>Armor:</strong> +${effects.armor}</div>`);
        }
        if (effects.hp != null) {
            parts.push(`<div><strong>HP:</strong> +${effects.hp}</div>`);
        }
        if (effects.damage != null) {
            parts.push(`<div><strong>Dano:</strong> +${effects.damage}</div>`);
        }
        if (effects.damageDice) {
            parts.push(`<div><strong>Dano (dice):</strong> ${effects.damageDice}</div>`);
        }
        if (effects.armor_ignore) {
            parts.push(`<div><strong>Ignora armadura:</strong> ${effects.armor_ignore}</div>`);
        }
        if (effects.special) {
            parts.push(`<div><strong>Especial:</strong> ${effects.special}</div>`);
        }

        return parts.join('');
    }

    function renderCyberwareBonusList(char) {
        const container = document.getElementById('cyberware-bonus-list');
        if (!container) return;

        container.innerHTML = '';
        if (!char || !char.cyberware_by_body_part || Object.keys(char.cyberware_by_body_part).length === 0) {
            container.innerHTML = '<tr><td colspan="3" style="color:#888; text-align:center;">Nenhuma habilidade extra de cibernética instalada.</td></tr>';
            return;
        }

        // Coletar todas as cibernéticas de todas as partes do corpo
        const allCyberware = [];
        Object.entries(char.cyberware_by_body_part).forEach(([bodyPart, cyberwareIds]) => {
            cyberwareIds.forEach(cyberwareId => {
                const cyberware = getCyberware(cyberwareId);
                if (cyberware) {
                    allCyberware.push({
                        cyberware,
                        bodyPart: BODY_PARTS_LABELS[bodyPart] || bodyPart
                    });
                }
            });
        });

        allCyberware.forEach(({cyberware, bodyPart}) => {
            const effects = cyberware.effects || {};
            const mechanics = [];
            if (effects.stats) {
                mechanics.push('Stats: ' + Object.entries(effects.stats).map(([stat, val]) => `${stat.replace('stat-', '').toUpperCase()} ${val > 0 ? '+' : ''}${val}`).join(', '));
            }
            if (effects.armor != null) mechanics.push(`Armor +${effects.armor}`);
            if (effects.hp != null) mechanics.push(`HP +${effects.hp}`);
            if (effects.damage != null) mechanics.push(`Dano +${effects.damage}`);
            if (effects.damageDice) mechanics.push(`Dano (${effects.damageDice})`);
            if (effects.armor_ignore) mechanics.push(`Ignora armadura: ${effects.armor_ignore}`);
            if (effects.special) mechanics.push(`Especial: ${effects.special}`);
            if (mechanics.length === 0) mechanics.push('Nenhum bônus mecânico listado.');

            const skills = effects.skills ? Object.entries(effects.skills).map(([skill, val]) => `${skill.replace('skill-', '').toUpperCase()} ${val > 0 ? '+' : ''}${val}`).join(', ') : '-';

            container.innerHTML += `
                <tr>
                    <td>${cyberware.name} <span style="font-size:0.8em;color:#666">(${bodyPart})</span></td>
                    <td>${mechanics.join(' / ')}</td>
                    <td>${skills}</td>
                </tr>
            `;
        });
    }

    function getBodyPartFromCyberwareLocation(location) {
        // Mapeia localização genérica para uma parte específica do corpo
        // Como não sabemos qual lado específico, vamos escolher um padrão
        const locationMap = {
            "Cabeça": "cabeca",
            "Olhos": "olho-direito", // padrão para olho direito
            "Braços": "braco-direito", // padrão para braço direito
            "Mãos": "mao-direita", // padrão para mão direita
            "Pernas": "perna-direita", // padrão para perna direita
            "Tórax": "torax"
        };
        return locationMap[location] || "cabeca"; // fallback para cabeça
    }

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

    // ============ INICIALIZAÇÃO DO SELETOR DE ARMAS ============
    function initializeWeaponSelector() {
        const typeSelector = document.getElementById('weapon-type-selector');
        const nameSelector = document.getElementById('weapon-name-selector');
        const addBtn = document.getElementById('add-selected-weapon-btn');

        if (!typeSelector || !nameSelector || !addBtn) return;

        // Popular dropdown de tipos
        const types = getWeaponTypes();
        typeSelector.innerHTML = '<option value="">-- Selecionar Tipo --</option>';
        types.forEach(type => {
            const opt = document.createElement('option');
            opt.value = type;
            opt.textContent = type;
            typeSelector.appendChild(opt);
        });

        // Mudar tipo selecionado
        typeSelector.addEventListener('change', function() {
            nameSelector.innerHTML = '';
            if (this.value === '') {
                nameSelector.disabled = true;
                nameSelector.innerHTML = '<option value="">-- Escolha um tipo primeiro --</option>';
                addBtn.disabled = true;
                return;
            }

            const weapons = getWeaponsByType(this.value);
            nameSelector.disabled = false;
            nameSelector.innerHTML = '<option value="">-- Selecionar Arma --</option>';
            weapons.forEach(weapon => {
                const opt = document.createElement('option');
                opt.value = weapon.name;
                opt.textContent = weapon.name;
                nameSelector.appendChild(opt);
            });
        });

        // Ativar/desativar botão de adicionar quando uma arma é selecionada
        nameSelector.addEventListener('change', function() {
            addBtn.disabled = (this.value === '');
        });

        // Adicionar arma selecionada à tabela
        addBtn.addEventListener('click', function() {
            const weaponName = nameSelector.value;
            if (!weaponName) return;

            const weapon = getWeapon(weaponName);
            if (!weapon) return;

            const weaponsList = document.getElementById('weapons-list');
            const row = document.createElement('tr');
            const uniqueId = 'img-w-' + Math.random().toString(36).substr(2, 9);

            row.innerHTML = `
        <td style="width:40px; text-align:center;">
            <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
            <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:1px dashed #444;cursor:pointer;overflow:hidden;color:#888;">+</label>
        </td>
        <td><input type="text" value="${weapon.name}"></td>
        <td><input type="text" value="${weapon.type}"></td>
        <td><input type="text" value="${weapon.precision}"></td>
        <td><input type="text" value="${weapon.conceal}"></td>
        <td><input type="text" value="${weapon.avail}"></td>
        <td><input type="text" value="${weapon.damage}"></td>
        <td><input type="text" value="${weapon.ammo}"></td>
        <td><input type="text" value="${weapon.rof}"></td>
        <td><input type="text" value="${weapon.reliability}"></td>
        <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>
            `;

            bindItemImageEvent(row.querySelector('input[type="file"]'));
            weaponsList.appendChild(row);
            saveCurrentCharacter();

            // Limpar seletores para adicionar outra arma
            typeSelector.value = '';
            nameSelector.value = '';
            nameSelector.disabled = true;
            addBtn.disabled = true;
            nameSelector.innerHTML = '<option value="">-- Escolha um tipo primeiro --</option>';
        });
    }

    // ============ INICIALIZAÇÃO DO SELETOR DE CIBERNÉTICAS ============
    // ============ INICIALIZAÇÃO DO SELETOR DE CIBERNÉTICAS POR PARTE ============
    function initializeCyberwareSelector(bodyPart = null) {
        // Se bodyPart for especificado, é um seletor específico daquela parte
        if (bodyPart) {
            const nameSelector = document.getElementById('cyberware-name-selector');
            const addBtn = document.getElementById('add-selected-cyberware-btn');
            const descriptionEl = document.getElementById('cyberware-description');
            const selectorContainer = document.getElementById('implant-selector-container');

            if (!nameSelector || !addBtn || !selectorContainer) return;

            // Obter a localização correspondente à parte do corpo
            const location = getCyberwareLocationFromBodyPart(bodyPart);
            if (!location) {
                selectorContainer.style.display = 'none';
                return;
            }

            // Mostrar container do seletor
            selectorContainer.style.display = 'block';

            // Popular dropdown com cibernéticas dessa localização
            const cyberwares = getCyberwareByLocation(location);
            nameSelector.innerHTML = '<option value="">-- Selecionar Cibernética --</option>';
            cyberwares.forEach(cyberware => {
                const opt = document.createElement('option');
                opt.value = cyberware.id;
                opt.textContent = cyberware.name;
                opt.dataset.description = cyberware.description || 'Sem descrição';
                nameSelector.appendChild(opt);
            });

            // Remover listeners antigos se existirem
            const newNameSelector = nameSelector.cloneNode(true);
            nameSelector.parentNode.replaceChild(newNameSelector, nameSelector);
            const updatedNameSelector = document.getElementById('cyberware-name-selector');
            
            const newAddBtn = addBtn.cloneNode(true);
            addBtn.parentNode.replaceChild(newAddBtn, addBtn);
            const updatedAddBtn = document.getElementById('add-selected-cyberware-btn');

            // Mostrar descrição ao selecionar
            updatedNameSelector.addEventListener('change', function() {
                updatedAddBtn.disabled = (this.value === '');
                if (this.value) {
                    const selectedOption = this.options[this.selectedIndex];
                    const cyberwareId = selectedOption.value;
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const ph = parseHumanityCost(cyberware.humanityCost);
                        descriptionEl.innerHTML = `
                            <strong>${cyberware.name}</strong><br>
                            <em>${cyberware.description || 'Sem descrição'}</em><br>
                            <strong>Custo:</strong> ${cyberware.price || '0'} €$<br>
                            <strong>Custo de Humanidade (PH):</strong> ${ph}<br>
                            <strong>Efeitos mecânicos:</strong><br>
                            ${formatCyberwareEffects(cyberware.effects)}
                        `;
                        descriptionEl.style.display = 'block';
                    } else {
                        descriptionEl.style.display = 'none';
                    }
                } else {
                    descriptionEl.style.display = 'none';
                }
            });

            // Instalar cibernética
            updatedAddBtn.addEventListener('click', function() {
                const cyberwareId = updatedNameSelector.value;
                if (!cyberwareId) return;

                const cyberware = getCyberware(cyberwareId);
                if (!cyberware) return;

                // Calcular custo de humanidade
                const humanityCost = parseHumanityCost(cyberware.humanityCost);

                // Aplicar efeitos no personagem carregado
                if (currentCharId && characters) {
                    const char = characters.find(c => c.id === currentCharId);
                    if (char) {
                        applyCyberwareEffects(char, cyberwareId, true);

                        // Registrar cibernética instalada na parte específica do corpo
                        char.cyberware_by_body_part = char.cyberware_by_body_part || {};
                        char.cyberware_by_body_part[bodyPart] = char.cyberware_by_body_part[bodyPart] || [];
                        if (!char.cyberware_by_body_part[bodyPart].includes(cyberwareId)) {
                            char.cyberware_by_body_part[bodyPart].push(cyberwareId);
                        }

                        // Registrar humanidade paga por cibernética
                        char.cyberware_humanity_cost = char.cyberware_humanity_cost || {};
                        char.cyberware_humanity_cost[cyberwareId] = humanityCost;

                        saveCurrentCharacter();

                        // Atualizar totalCyberPH e humanidade
                        saveImplantsToDB();

                        // Atualizar tabela de bônus (aba Equipamento & Vida)
                        renderCyberwareBonusList(char);

                        // Atualizar destaques no esqueleto (parte com implantes)
                        updateBodyPartHighlights();
                    }
                }

                // Recarregar o painel de implantes para mostrar o novo
                renderImplantPanel(bodyPart);

                // Mostrar feedback visual
                updatedAddBtn.textContent = '✓ INSTALADO';
                updatedAddBtn.style.borderColor = '#00ff00';
                updatedAddBtn.style.color = '#00ff00';
                setTimeout(() => {
                    updatedAddBtn.textContent = '+ INSTALAR';
                    updatedAddBtn.style.borderColor = '';
                    updatedAddBtn.style.color = '';
                }, 1500);

                // Limpar seletor, mas manter o resumo exibido para referência
                updatedNameSelector.value = '';
                updatedAddBtn.disabled = true;
                descriptionEl.style.opacity = '0.95';

                // Indicar que já foi instalado em um texto de status também
                const installedMsg = document.createElement('div');
                installedMsg.style.marginTop = '8px';
                installedMsg.style.fontSize = '0.9em';
                installedMsg.style.color = '#ff0';
                installedMsg.textContent = `✔ ${cyberware.name} instalado! Detalhes acima continuam disponíveis.`;

                // Remover mensagem antiga se existir
                const existingMsg = descriptionEl.querySelector('.installed-msg');
                if (existingMsg) existingMsg.remove();
                installedMsg.className = 'installed-msg';
                descriptionEl.appendChild(installedMsg);
            });
        }
    }

    // Função para remover cibernética da lista e desfazer efeitos
    function removeCyberwareFromList(btn, cyberwareId, humanityCost = 0) {
        const row = btn.closest('tr');
        if (row) row.remove();

        if (currentCharId && characters) {
            const char = characters.find(c => c.id === currentCharId);
            if (char) {
                applyCyberwareEffects(char, cyberwareId, false);

                // Remover da parte específica do corpo
                if (char.cyberware_by_body_part && char.cyberware_by_body_part[selectedBodyPart]) {
                    char.cyberware_by_body_part[selectedBodyPart] = char.cyberware_by_body_part[selectedBodyPart].filter(id => id !== cyberwareId);
                    // Se a parte ficou vazia, remover a entrada
                    if (char.cyberware_by_body_part[selectedBodyPart].length === 0) {
                        delete char.cyberware_by_body_part[selectedBodyPart];
                    }
                }

                // Limpar registro de custo se existir
                if (char.cyberware_humanity_cost) {
                    delete char.cyberware_humanity_cost[cyberwareId];
                }

                saveCurrentCharacter();

                // Atualizar totalCyberPH e humanidade
                saveImplantsToDB();

                // Atualizar a sessão de bônus de cibernética em "Equipamento & Vida"
                renderCyberwareBonusList(char);

                if (selectedCyberwareId === cyberwareId) {
                    clearCyberwareDetails();
                }

                // Recarregar o painel de implantes para atualizar a visualização
                if (selectedBodyPart) {
                    renderImplantPanel(selectedBodyPart);
                }
            }
        }
    }

    // Necessário para os botões inline `onclick="removeCyberwareFromList(...)"` funcionarem.
    window.removeCyberwareFromList = removeCyberwareFromList;

    // ============ INICIALIZAÇÃO DE RASTREAMENTO DE PARTES DO CORPO ============
    // REMOVIDO: initializeBodyPartTracking() - duplicava listeners com initBodySkeleton()

    // Chamar após DOM estar pronto
    initializeWeaponSelector();
    initializeCyberwareSelector();
    // initializeBodyPartTracking(); // REMOVIDO - listeners já estão em initBodySkeleton()

    // Enforce HTML min/max and input limits for Stats & Skills
    document.querySelectorAll('.stat-input').forEach(input => {
        input.setAttribute('min', '0');
        input.setAttribute('max', '10');
        input.addEventListener('change', function() {
            if (this.value !== '') {
                let val = parseInt(this.value);
                if (val > 10) this.value = 10;
                if (val < 0) this.value = 0;
            }
        });
    });

    const MAX_SKILL_POINTS = 40;
    // Custo em PE para cada incremento de nível (de k para k+1).
    // 0->1 = 5; 1->2 = 10; 2->3 = 20; 3->4 = 25; 4->5 = 30; 5->6 = 35; 6->7 = 40; 7->8 = 50; 8->9 = 60; 9->10 = 70
    const PE_COST_BY_FROM_LEVEL = [5, 10, 20, 25, 30, 35, 40, 50, 60, 70];

    const NO_PAID_STEPS_MASK = 0; // bitmask: bit k indica que o incremento (k -> k+1) foi pago com PE

    function getTotalSkillRanks() {
        let total = 0;
        document.querySelectorAll('.skill-group input').forEach(input => {
            total += (parseInt(input.value) || 0);
        });
        return total;
    }

    function getSkillLevelsSnapshot() {
        const levels = [];
        document.querySelectorAll('.skill-group input').forEach(input => {
            levels.push(parseInt(input.value) || 0);
        });
        return levels;
    }

    function getSkillNextIncrementCost(level) {
        if (level >= 10) return null;
        return PE_COST_BY_FROM_LEVEL[level] || 0;
    }

    // Simula quantos upgrades (incrementos de 1 rank) dá para comprar com PE.
    // Para maximizar a quantidade de ranks pagos, escolhe:
    // - primeiro os upgrades mais caros para "consumir" o limite grátis até 40
    // - depois os mais baratos para consumir o orçamento de PE
    function simulatePaidUpgradesWithPE(levels, budgetPE, freeRemaining) {
        const localLevels = [...levels];
        let pe = Math.max(0, parseFloat(budgetPE) || 0);
        let free = Math.max(0, parseInt(freeRemaining, 10) || 0);
        let paidCount = 0;

        // Consome ranks grátis (até chegar em 40) escolhendo o próximo mais caro.
        while (free > 0) {
            let bestIdx = -1;
            let bestCost = -1;
            for (let i = 0; i < localLevels.length; i++) {
                const level = localLevels[i];
                const cost = getSkillNextIncrementCost(level);
                if (cost === null) continue;
                if (cost > bestCost) {
                    bestCost = cost;
                    bestIdx = i;
                }
            }
            if (bestIdx === -1) break; // nada mais para subir
            localLevels[bestIdx] += 1;
            free -= 1;
        }

        // Compra com PE escolhendo o próximo mais barato.
        while (pe > 0) {
            let bestIdx = -1;
            let bestCost = Infinity;
            for (let i = 0; i < localLevels.length; i++) {
                const level = localLevels[i];
                const cost = getSkillNextIncrementCost(level);
                if (cost === null) continue;
                if (cost < bestCost) {
                    bestCost = cost;
                    bestIdx = i;
                }
            }
            if (bestIdx === -1) break;
            if (bestCost > pe) break;
            pe -= bestCost;
            localLevels[bestIdx] += 1;
            paidCount += 1;
        }

        return paidCount;
    }

    function updateSkillPoints() {
        const trackerEl = document.getElementById('available-skill-points');
        const peExtraEl = document.getElementById('available-skill-points-pe-extra');
        if (!trackerEl) return getTotalSkillRanks();

        const total = getTotalSkillRanks();
        const freeRemaining = MAX_SKILL_POINTS - total;
        const peEl = document.getElementById('char-hum');
        const pe = peEl ? (parseFloat(peEl.value) || 0) : 0;

        // Parte grátis: nunca mostra negativo.
        const freeToShow = Math.max(0, freeRemaining);
        trackerEl.innerText = String(freeToShow);
        trackerEl.style.color = 'inherit';
        trackerEl.style.textShadow = 'none';

        // Parte paga: quantos incrementos adicionais além do limite grátis podem ser comprados com os PE atuais.
        const levels = getSkillLevelsSnapshot();
        const paidUpgrades = simulatePaidUpgradesWithPE(levels, pe, Math.max(0, freeRemaining));

        if (peExtraEl && paidUpgrades > 0 && pe > 0) {
            peExtraEl.style.display = 'inline';
            peExtraEl.style.color = 'var(--neon-blue, #00f3ff)';
            peExtraEl.style.textShadow = '0 0 5px var(--neon-blue, #00f3ff)';
            peExtraEl.innerText = `+${paidUpgrades}`;
        } else if (peExtraEl) {
            peExtraEl.style.display = 'none';
            peExtraEl.innerText = '';
        }

        return total;
    }

    function getUpgradeCostPE(fromLevelInclusive, toLevelExclusive) {
        // Soma custos de (k -> k+1) para k = fromLevelInclusive ... toLevelExclusive-1
        let cost = 0;
        for (let k = fromLevelInclusive; k < toLevelExclusive; k++) {
            const safeK = Math.min(Math.max(k, 0), 9);
            cost += PE_COST_BY_FROM_LEVEL[safeK] || 0;
        }
        return cost;
    }

    function getPaidStepsMaskForInput(input) {
        const raw = parseInt(input?.dataset?.paidStepsMask, 10);
        return isNaN(raw) ? NO_PAID_STEPS_MASK : raw;
    }

    function isStatsComplete() {
        const statInputs = document.querySelectorAll('.stat-input');
        for (let input of statInputs) {
            if (parseInt(input.value) <= 0) return false;
        }
        return true;
    }

    document.querySelectorAll('.skill-group input').forEach(input => {
        input.setAttribute('min', '0');
        input.setAttribute('max', '10');

        // Usado para calcular a diferença de nível (path-dependent, já que o custo depende de quando passar de 40).
        input.dataset.prevSkillLevel = parseInt(input.value) || 0;
        if (!input.dataset.paidStepsMask) input.dataset.paidStepsMask = String(NO_PAID_STEPS_MASK);

        input.addEventListener('change', function() {
            if (this.value === '') return;

            const oldLevel = parseInt(this.dataset.prevSkillLevel) || 0;

            let newLevel = parseInt(this.value);
            if (isNaN(newLevel)) newLevel = oldLevel;
            if (newLevel > 10) newLevel = 10;
            if (newLevel < 0) newLevel = 0;
            this.value = newLevel;

            if (newLevel === oldLevel) return;

            // Verificar se a perícia é permitida para o papel (se não usar PE)
            const roleEl = document.getElementById('char-role');
            const currentRole = roleEl ? roleEl.value : 'solo';
            const allowedSkills = roleAllowedSkillsMap[currentRole] || [];
            const isAllowedSkill = allowedSkills.includes(this.id);

            const delta = newLevel - oldLevel; // quantos ranks a mais
            const totalAfter = getTotalSkillRanks(); // já inclui newLevel
            const totalBefore = totalAfter - (newLevel - oldLevel);

            const allowedWithoutPE = Math.max(0, MAX_SKILL_POINTS - totalBefore);
            const ranksPaidWithPE = Math.max(0, delta - allowedWithoutPE);

            // Se a perícia não é permitida e estamos tentando usar os 40 pontos iniciais gratuitamente
            if (!isAllowedSkill && ranksPaidWithPE < delta) {
                // Isto significa que estamos tentando usar pontos gratuitos em uma perícia não permitida
                this.value = oldLevel;
                this.dataset.prevSkillLevel = oldLevel;
                updateSkillPoints();
                updateSkillHighlighting();
                alert(`Esta perícia (${this.previousElementSibling.textContent}) não é permitida para o papel ${currentRole} usando pontos iniciais. Você pode usar PE para aumentar qualquer perícia.`);
                return;
            }

            if (newLevel < oldLevel) {
                // Refund: estorna o custo somente dos incrementos (k -> k+1) que estavam marcados como pagos.
                const peEl = document.getElementById('char-hum');
                const currentPE = peEl ? (parseFloat(peEl.value) || 0) : 0;
                let paidMask = getPaidStepsMaskForInput(this);

                let refundPE = 0;
                for (let k = newLevel; k < oldLevel; k++) {
                    const wasPaid = ((paidMask >> k) & 1) === 1;
                    if (wasPaid) refundPE += PE_COST_BY_FROM_LEVEL[k] || 0;
                }

                if (peEl && refundPE > 0) {
                    peEl.value = (currentPE + refundPE).toFixed(0);
                }

                // Remove da máscara os passos que foram desfeitos.
                for (let k = newLevel; k < oldLevel; k++) {
                    paidMask &= ~(1 << k);
                }
                this.dataset.paidStepsMask = String(paidMask);

                this.dataset.prevSkillLevel = newLevel;
                updateSkillPoints();
                syncPointsWithSkill();
                saveCurrentCharacter();
                return;
            }

            let costPE = 0;
            let fromK = null;
            if (ranksPaidWithPE > 0) {
                // Se ranksPaidWithPE > 0, pagamos pelos incrementos a partir do nível:
                // oldLevel + allowedWithoutPE  (incremento de k->k+1)
                fromK = oldLevel + allowedWithoutPE;
                const toKExclusive = newLevel; // k vai até newLevel-1
                costPE = getUpgradeCostPE(fromK, toKExclusive);
            }

            const peEl = document.getElementById('char-hum');
            const currentPE = peEl ? (parseFloat(peEl.value) || 0) : 0;

            if (costPE > currentPE) {
                // Reverte se não houver PE suficiente.
                this.value = oldLevel;
                this.dataset.prevSkillLevel = oldLevel;
                updateSkillPoints();
                updateSkillHighlighting();
                alert(`PE insuficiente para aumentar esta pericia. Necessário: ${costPE}, disponível: ${currentPE}.`);
                return;
            }

            // Deduz PE (quando costPE > 0)
            if (peEl && costPE > 0) {
                peEl.value = (currentPE - costPE).toFixed(0);
            }

            // Marca os incrementos recém-comprados como "pagos" (somente a faixa que atravessou o limite).
            if (this.dataset.paidStepsMask !== undefined && costPE > 0 && fromK !== null) {
                let paidMask = getPaidStepsMaskForInput(this);
                for (let k = fromK; k < newLevel; k++) {
                    paidMask |= (1 << k);
                }
                this.dataset.paidStepsMask = String(paidMask);
            }

            this.dataset.prevSkillLevel = newLevel;
            updateSkillPoints();
            updateSkillHighlighting();
            syncPointsWithSkill();
            saveCurrentCharacter();
        });
    });

    let currentCharId = null;

    const roleToSkillMap = {
        'roqueiro': 'skill-char',
        'solo': 'skill-comb',
        'netrunner': 'skill-intf',
        'tecnico': 'skill-rep',
        'nomade': 'skill-fam',
        'atravessador': 'skill-neg',
        'policia': 'skill-auth',
        'corporativo': 'skill-res',
        'midia': 'skill-cred',
        'tecnomedico': 'skill-med'
    };

    const rolePointsMap = {
        'roqueiro': [1000, 1500, 2000, 5000, 8000, 12000],
        'solo': [2000, 3000, 4500, 7000, 9000, 12000],
        'policia': [1000, 1200, 3000, 5000, 7000, 9000],
        'corporativo': [1500, 3000, 5000, 7000, 9000, 12000],
        'midia': [1000, 1200, 3000, 5000, 7000, 10000],
        'atravessador': [1500, 3000, 5000, 7000, 8000, 10000],
        'tecnico': [1000, 2000, 3000, 4000, 5000, 8000],
        'netrunner': [1000, 2000, 3000, 5000, 7000, 10000],
        'tecnomedico': [1000, 3000, 5000, 7000, 10000, 15000],
        'nomade': [1000, 1500, 2000, 3000, 4000, 5000]
    };

    // Mapa de perícias permitidas para os 40 pontos iniciais conforme o papel
    const roleAllowedSkillsMap = {
        'solo': ['skill-comb', 'skill-not', 'skill-curt', 'skill-bri', 'skill-bran', 'skill-arm', 'skill-fuz', 'skill-atl', 'skill-sub', 'skill-furt'],
        'tecnico': ['skill-rep', 'skill-not', 'skill-bas', 'skill-cib', 'skill-edu', 'skill-ped', 'skill-ele', 'skill-gir', 'skill-aero', 'skill-sele'],
        'policia': ['skill-auth', 'skill-not', 'skill-curt', 'skill-perc', 'skill-atl', 'skill-edu', 'skill-bri', 'skill-bran', 'skill-intg', 'skill-man'],
        'roqueiro': ['skill-char', 'skill-not', 'skill-atu', 'skill-est', 'skill-comp', 'skill-bri', 'skill-toc', 'skill-man', 'skill-pers', 'skill-sed'],
        'tecnomedico': ['skill-med', 'skill-not', 'skill-bas', 'skill-diag', 'skill-pes', 'skill-edu', 'skill-crio', 'skill-medc', 'skill-zoo', 'skill-perc'],
        'atravessador': ['skill-neg', 'skill-not', 'skill-fals', 'skill-curt', 'skill-bri', 'skill-bran', 'skill-arro', 'skill-pun', 'skill-intm', 'skill-pers'],
        'netrunner': ['skill-intf', 'skill-not', 'skill-bas', 'skill-edu', 'skill-sis', 'skill-cib', 'skill-term', 'skill-comp', 'skill-ele', 'skill-prog'],
        'corporativo': ['skill-res', 'skill-not', 'skill-perc', 'skill-edu', 'skill-pes', 'skill-soc', 'skill-pers', 'skill-mer', 'skill-est', 'skill-cuid'],
        'midia': ['skill-cred', 'skill-not', 'skill-comp', 'skill-edu', 'skill-pers', 'skill-perc', 'skill-soc', 'skill-man', 'skill-fot', 'skill-ent'],
        'nomade': ['skill-fam', 'skill-not', 'skill-resi', 'skill-bran', 'skill-fuz', 'skill-cond', 'skill-bas', 'skill-srv', 'skill-bri', 'skill-atl']
    };

    function syncPointsWithSkill() {
        const roleEl = document.getElementById('char-role');
        const ptsEl = document.getElementById('char-pts');
        if (!roleEl || !ptsEl) return;

        const role = roleEl.value;
        const skillId = roleToSkillMap[role];
        const skillInput = document.getElementById(skillId);
        if (!skillInput) return;

        const val = parseInt(skillInput.value) || 0;
        let points = 0;

        // Use specific map if exists, otherwise default to "policia" progression
        const progression = rolePointsMap[role] || rolePointsMap['policia'];
        
        if (val <= 5) points = progression[0];
        else if (val === 6) points = progression[1];
        else if (val === 7) points = progression[2];
        else if (val === 8) points = progression[3];
        else if (val === 9) points = progression[4];
        else if (val >= 10) points = progression[5];

        ptsEl.value = points;
    }

    // Add listeners to special skill inputs for point sync
    Object.values(roleToSkillMap).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.oninput = () => {
            syncPointsWithSkill();
        };
    });

    function applyRoleRestrictions() {
        const roleEl = document.getElementById('char-role');
        if (!roleEl) return;
        
        const selectedRole = roleEl.value;
        const activeSkillId = roleToSkillMap[selectedRole];
        const allowedSkillsForRole = roleAllowedSkillsMap[selectedRole] || [];
        
        // Target specifically the Special Abilities group
        const specialSkillIds = Object.values(roleToSkillMap);
        
        // Aplicar restrições às habilidades especiais por papel
        specialSkillIds.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                if (id === activeSkillId) {
                    input.disabled = false;
                    input.style.opacity = "1";
                    input.style.cursor = "text";
                } else {
                    input.disabled = true;
                    input.value = 0; // Reset other special skills
                    // Mantém a máscara de passos pagos consistente com o valor atual.
                    input.dataset.paidStepsMask = String(NO_PAID_STEPS_MASK);
                    input.dataset.prevSkillLevel = 0;
                    input.style.opacity = "0.5";
                    input.style.cursor = "not-allowed";
                }
            }
        });

        // Aplicar estilos visuais a todas as perícias conforme sua permissão para o papel
        updateSkillHighlighting();

        syncPointsWithSkill(); // Sync points when role muda ou na carga inicial
    }

    function updateSkillHighlighting() {
        const roleEl = document.getElementById('char-role');
        const selectedRole = roleEl ? roleEl.value : null;
        const allowedSkillsForRole = roleAllowedSkillsMap[selectedRole] || [];

        document.querySelectorAll('.skill-group input').forEach(input => {
            const skillId = input.id;
            const label = input.previousElementSibling;
            const value = parseInt(input.value) || 0;

            input.classList.remove('skill-allowed', 'skill-invested');
            if (label) label.classList.remove('skill-allowed-label', 'skill-invested-label');

            if (allowedSkillsForRole.includes(skillId)) {
                input.classList.add('skill-allowed');
                if (label) label.classList.add('skill-allowed-label');
            }

            if (!allowedSkillsForRole.includes(skillId) && value > 0) {
                input.classList.add('skill-invested');
                if (label) label.classList.add('skill-invested-label');
            }
        });
    }

    document.getElementById('char-role').onchange = () => {
        applyRoleRestrictions();
        // Mantém coerência com o cálculo de PE no próximo upgrade.
        document.querySelectorAll('.skill-group input').forEach(i => {
            i.dataset.prevSkillLevel = parseInt(i.value) || 0;
        });
        updateSkillPoints();
        updateSkillHighlighting();
        saveCurrentCharacter();
    };

    const hpInput = document.getElementById('char-current-hp');
    if (hpInput) {
        hpInput.addEventListener('input', () => {
            updateHealthBar();
            saveCurrentCharacter();
        });
    }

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
        console.log("Botão NOVO OPERATIVO clicado.");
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
            lifepath: {},
            lp_events: [],
            deck: '',
            vit: 0,
            currentHp: undefined,
            diceRolled: false,
            dicePool: [],
            rerolledStats: {}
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
        const nameEl = document.getElementById('char-name');
        if (nameEl) char.name = nameEl.value;
        const roleEl = document.getElementById('char-role');
        if (roleEl) char.role = roleEl.value;
        const ptsEl = document.getElementById('char-pts');
        if (ptsEl) char.pts = ptsEl.value;
        // Lifepath Fields
        char.lifepath = char.lifepath || {};
        document.querySelectorAll('[id^="lp-"]').forEach(el => {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                char.lifepath[el.id] = el.value;
            }
        });

        char.deck_info = {
            model: document.getElementById('deck-model') ? document.getElementById('deck-model').value : '',
            cpu: document.getElementById('deck-cpu') ? document.getElementById('deck-cpu').value : '1',
            type: document.querySelector('input[name="deck-type"]:checked') ? document.querySelector('input[name="deck-type"]:checked').value : 'Padrão',
            periph: document.querySelector('input[name="deck-periph"]:checked') ? document.querySelector('input[name="deck-periph"]:checked').value : 'Nenhum',
            price: document.getElementById('deck-price') ? document.getElementById('deck-price').value : '0',
            datawall: document.getElementById('deck-datawall') ? document.getElementById('deck-datawall').value : '0',
            gateway: document.getElementById('deck-gateway') ? document.getElementById('deck-gateway').value : '0',
            speed: document.getElementById('deck-speed') ? document.getElementById('deck-speed').value : '0',
            memory: document.getElementById('deck-memory') ? document.getElementById('deck-memory').value : '0'
        };
        const deckEl = document.getElementById('deck-data');
        if (deckEl) char.deck = deckEl.value;
        const repEl = document.getElementById('char-rep');
        if (repEl) char.rep = repEl.value;
        const humEl = document.getElementById('char-hum');
        if (humEl) char.hum = humEl.value;
        const btmEl = document.getElementById('stat-btm');
        if (btmEl) char.btm = btmEl.value;
        const vitEl = document.getElementById('stat-vit');
        if (vitEl) char.vit = vitEl.value;
        const currentHpEl = document.getElementById('char-current-hp');
        if (currentHpEl) char.currentHp = currentHpEl.value;

        // Stats
        document.querySelectorAll('.stat-input').forEach(input => {
            char.stats[input.id] = input.value;
        });

        // Skills
        document.querySelectorAll('.skill-group input').forEach(input => {
            char.skills[input.id] = input.value;
            char.skills_paid_steps_mask = char.skills_paid_steps_mask || {};
            char.skills_paid_steps_mask[input.id] = getPaidStepsMaskForInput(input);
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
            if (inputs.length >= 3) {
                return {
                    type: inputs[0].value,
                    ph: inputs[1].value,
                    price: inputs[2].value
                };
            }
            return null;
        }).filter(i => i !== null);

        // Weapons (9 fields + image)
        char.weapons = Array.from(document.querySelectorAll('#weapons-list tr')).map(row => {
            const inputs = row.querySelectorAll('input:not([type="file"])');
            const imgEl = row.querySelector('.img-preview-label img');
            if (inputs.length >= 9) {
                return {
                    image: imgEl ? imgEl.src : null,
                    name: inputs[0].value,
                    type: inputs[1].value,
                    precision: inputs[2].value,
                    conceal: inputs[3].value,
                    avail: inputs[4].value,
                    damage: inputs[5].value,
                    ammo: inputs[6].value,
                    rof: inputs[7].value,
                    reliability: inputs[8].value
                };
            }
            return null;
        }).filter(i => i !== null);

        // Gear (4 fields + image)
        char.gear = Array.from(document.querySelectorAll('#gear-list tr')).map(row => {
            const inputs = row.querySelectorAll('input:not([type="file"])');
            const imgEl = row.querySelector('.img-preview-label img');
            if (inputs.length >= 4) {
                return {
                    image: imgEl ? imgEl.src : null,
                    item: inputs[0].value,
                    type: inputs[1].value,
                    price: inputs[2].value,
                    weight: inputs[3].value
                };
            }
            return null;
        }).filter(i => i !== null);

        char.programs = Array.from(document.querySelectorAll('#programs-list tr')).map(row => {
            const inputs = row.querySelectorAll('input:not([type="file"])');
            const imgEl = row.querySelector('.img-preview-label img');
            if (inputs.length >= 5) {
                return {
                    image: imgEl ? imgEl.src : null,
                    name: inputs[0].value,
                    type: inputs[1].value,
                    um: inputs[2].value,
                    strength: inputs[3].value,
                    price: inputs[4].value
                };
            }
            return null;
        }).filter(i => i !== null);

        // Lifepath Events
        char.lp_events = Array.from(document.querySelectorAll('#lp-events-list tr')).map(row => {
            const inputs = row.querySelectorAll('input');
            if (inputs.length >= 2) {
                return {
                    date: inputs[0].value,
                    event: inputs[1].value
                };
            }
            return null;
        }).filter(i => i !== null);

        saveToDB();
    }

    function loadCharacterData(char) {
        document.getElementById('char-name').value = char.name || '';
        document.getElementById('char-role').value = char.role || 'solo';
        document.getElementById('char-pts').value = char.pts || 0;
        const deckDataEl = document.getElementById('deck-data');
        if (deckDataEl) deckDataEl.value = char.deck || '';
        
        if (document.getElementById('deck-model')) {
            document.getElementById('deck-model').value = char.deck_info ? char.deck_info.model : '';
        }
        if (document.getElementById('deck-cpu')) {
            document.getElementById('deck-cpu').value = char.deck_info ? char.deck_info.cpu : '1';
        }
        if (char.deck_info && char.deck_info.type) {
            const radio = document.querySelector(`input[name="deck-type"][value="${char.deck_info.type}"]`);
            if (radio) radio.checked = true;
        } else {
            const defaultRadio = document.querySelector('input[name="deck-type"][value="Padrão"]');
            if (defaultRadio) defaultRadio.checked = true;
        }

        if (char.deck_info && char.deck_info.periph) {
            const radio = document.querySelector(`input[name="deck-periph"][value="${char.deck_info.periph}"]`);
            if (radio) radio.checked = true;
        } else {
            const defaultRadio = document.querySelector('input[name="deck-periph"][value="Nenhum"]');
            if (defaultRadio) defaultRadio.checked = true;
        }

        if (document.getElementById('deck-price')) {
            document.getElementById('deck-price').value = char.deck_info && char.deck_info.price !== undefined ? char.deck_info.price : '';
            document.getElementById('deck-datawall').value = char.deck_info && char.deck_info.datawall !== undefined ? char.deck_info.datawall : '';
            document.getElementById('deck-gateway').value = char.deck_info && char.deck_info.gateway !== undefined ? char.deck_info.gateway : '';
            document.getElementById('deck-speed').value = char.deck_info && char.deck_info.speed !== undefined ? char.deck_info.speed : '';
            document.getElementById('deck-memory').value = char.deck_info && char.deck_info.memory !== undefined ? char.deck_info.memory : '';
        }

        // Load Lifepath Fields
        document.querySelectorAll('[id^="lp-"]').forEach(el => {
            if (char.lifepath && char.lifepath[el.id] !== undefined) {
                el.value = char.lifepath[el.id];
            } else {
                el.value = '';
            }
        });
        document.getElementById('char-rep').value = char.rep || 0;
        document.getElementById('char-hum').value = char.hum || 0;
        document.getElementById('stat-btm').value = char.btm || 0;
        document.getElementById('stat-vit').value = char.vit || 0;

        const currentHpEl = document.getElementById('char-current-hp');
        if (currentHpEl) {
            currentHpEl.value = char.currentHp !== undefined ? char.currentHp : (char.stats && char.stats['stat-body'] ? char.stats['stat-body'] * 5 : 0);
        }

        const preview = document.getElementById('image-preview');
        preview.innerHTML = char.image ? `<img src="${char.image}">` : '<span>SEM IMAGEM</span>';

        // Reset and Load Stats
        document.querySelectorAll('.stat-input').forEach(i => {
            i.value = 0;
            if (i.id === 'stat-body') delete i.dataset.prevBody;
        });
        Object.entries(char.stats || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });

        // Reset and Load Skills
        document.querySelectorAll('.skill-group input').forEach(i => i.value = 0);
        Object.entries(char.skills || {}).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });
        // Restore paid steps mask (used for PE refunds on skill decrease).
        document.querySelectorAll('.skill-group input').forEach(i => {
            const mask = char.skills_paid_steps_mask && char.skills_paid_steps_mask[i.id] !== undefined
                ? char.skills_paid_steps_mask[i.id]
                : NO_PAID_STEPS_MASK;
            i.dataset.paidStepsMask = String(parseInt(mask, 10) || NO_PAID_STEPS_MASK);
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

        // Cyberware - Carregar cibernéticas instaladas e aplicar efeitos
        const implantListBody = document.getElementById('implant-list-body');
        if (implantListBody) {
            implantListBody.innerHTML = '';

            // Migrar cibernéticas antigas para a nova estrutura se necessário
            if (char.cyberware_installed && !char.cyberware_by_body_part) {
                char.cyberware_by_body_part = {};
                // Para migração, vamos colocar todas as cibernéticas antigas em uma parte genérica
                // O usuário pode reorganizar depois
                char.cyberware_installed.forEach(cyberwareId => {
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const bodyPart = getBodyPartFromCyberwareLocation(cyberware.location);
                        if (bodyPart) {
                            char.cyberware_by_body_part[bodyPart] = char.cyberware_by_body_part[bodyPart] || [];
                            if (!char.cyberware_by_body_part[bodyPart].includes(cyberwareId)) {
                                char.cyberware_by_body_part[bodyPart].push(cyberwareId);
                            }
                        }
                    }
                });
                // Limpar a estrutura antiga após migração
                delete char.cyberware_installed;
                saveCurrentCharacter();
            }
        }

        // Atualizar total de humanidade gasto em cibernéticas
        updateTotalHumanityCost(char);

        // Atualizar lista de bônus extras de cibernética na aba de equipamentos
        renderCyberwareBonusList(char);

        // Cyberware legado (aba "IMPLANTES" antigo)
        const cyberList = document.getElementById('cyberware-list');
        if (cyberList) {
            cyberList.innerHTML = '';
            (char.cyberware || []).forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><input type="text" value="${item.type || ''}"></td>
                    <td><input type="number" value="${item.ph || 0}"></td>
                    <td><input type="number" value="${item.price || 0}"></td>
                    <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove()" style="margin:0;padding:2px 5px">X</button></td>
                `;
                cyberList.appendChild(row);
            });
        }

        // Weapons
        const weaponsList = document.getElementById('weapons-list');
        weaponsList.innerHTML = '';
        (char.weapons || []).forEach(item => {
            const row = document.createElement('tr');
            const uniqueId = 'img-w-' + Math.random().toString(36).substr(2, 9);
            const imgHtml = item.image ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover;">` : `+`;
            const borderStyle = item.image ? 'none' : '1px dashed #444';
            row.innerHTML = `
                <td style="width:40px; text-align:center;">
                    <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                    <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:${borderStyle};cursor:pointer;overflow:hidden;color:#888;">${imgHtml}</label>
                </td>
                <td><input type="text" value="${item.name || ''}"></td>
                <td><input type="text" value="${item.type || ''}"></td>
                <td><input type="text" value="${item.precision || ''}"></td>
                <td><input type="text" value="${item.conceal || ''}"></td>
                <td><input type="text" value="${item.avail || ''}"></td>
                <td><input type="text" value="${item.damage || ''}"></td>
                <td><input type="text" value="${item.ammo || ''}"></td>
                <td><input type="text" value="${item.rof || ''}"></td>
                <td><input type="text" value="${item.reliability || ''}"></td>
                <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>
            `;
            bindItemImageEvent(row.querySelector('input[type="file"]'));
            weaponsList.appendChild(row);
        });

        // Gear
        const gearList = document.getElementById('gear-list');
        gearList.innerHTML = '';
        (char.gear || []).forEach(item => {
            const row = document.createElement('tr');
            const uniqueId = 'img-g-' + Math.random().toString(36).substr(2, 9);
            const imgHtml = item.image ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover;">` : `+`;
            const borderStyle = item.image ? 'none' : '1px dashed #444';
            row.innerHTML = `
                <td style="width:40px; text-align:center;">
                    <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                    <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:${borderStyle};cursor:pointer;overflow:hidden;color:#888;">${imgHtml}</label>
                </td>
                <td><input type="text" value="${item.item || ''}"></td>
                <td><input type="text" value="${item.type || ''}"></td>
                <td><input type="number" value="${item.price || ''}"></td>
                <td><input type="number" value="${item.weight || ''}"></td>
                <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); updateWeightCapacity(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>
            `;
            bindItemImageEvent(row.querySelector('input[type="file"]'));
            gearList.appendChild(row);
        });

        const programsList = document.getElementById('programs-list');
        if (programsList) {
            programsList.innerHTML = '';
            (char.programs || []).forEach(item => {
                const row = document.createElement('tr');
                const uniqueId = 'img-p-' + Math.random().toString(36).substr(2, 9);
                const imgHtml = item.image ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover;">` : `+`;
                const borderStyle = item.image ? 'none' : '1px dashed #444';
                row.innerHTML = `
                    <td style="width:40px; text-align:center;">
                        <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                        <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:${borderStyle};cursor:pointer;overflow:hidden;color:#888;">${imgHtml}</label>
                    </td>
                    <td><input type="text" value="${item.name || ''}"></td>
                    <td><input type="text" value="${item.type || ''}"></td>
                    <td><input type="text" value="${item.um || ''}"></td>
                    <td><input type="text" value="${item.strength || ''}"></td>
                    <td><input type="number" value="${item.price || ''}"></td>
                    <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>
                `;
                bindItemImageEvent(row.querySelector('input[type="file"]'));
                programsList.appendChild(row);
            });
        }

        // Lifepath Events
        const lpEventsList = document.getElementById('lp-events-list');
        lpEventsList.innerHTML = '';
        (char.lp_events || []).forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="text" value="${item.date || ''}"></td>
                <td><input type="text" value="${item.event || ''}"></td>
                <td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove()" style="margin:0;padding:2px 5px">X</button></td>
            `;
            lpEventsList.appendChild(row);
        });

        // Some older saved characters may not have cached this value; recompute if missing.
        if (char.totalCyberPH === undefined || char.totalCyberPH === null) {
            let totalPH = 0;
            // Incluir implantes legados (cyberware_by_part)
            Object.values(char.cyberware_by_part || {}).forEach(partList => {
                partList.forEach(imp => {
                    totalPH += (parseFloat(imp.ph) || 0);
                });
            });
            // Incluir novas cibernéticas (cyberware_installed)
            if (char.cyberware_installed && char.cyberware_installed.length > 0) {
                char.cyberware_installed.forEach(cyberwareId => {
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                        totalPH += ph;
                    }
                });
            }
            char.totalCyberPH = totalPH;
        }

        applyRoleRestrictions();
        
        // Reinitialize weapon selector dropdowns
        initializeWeaponSelector();
        
        // Reinitialize cyberware selector dropdowns
        initializeCyberwareSelector();
        updateDerivedStats();
        renderDicePool();
        updateSkillPoints();
        // Sincroniza o "nível anterior" para que o cálculo de PE no próximo upgrade funcione.
        document.querySelectorAll('.skill-group input').forEach(i => {
            i.dataset.prevSkillLevel = parseInt(i.value) || 0;
        });
        if (document.getElementById('cyberware-list')) bindCyberwareEvents();
        bindGearEvents();
        updateWeightCapacity();
    }

    // --- TAB SYSTEM ---
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.onclick = () => {
            const target = tab.dataset.tab;
            
            // Check if trying to access equipment or cyberware tabs without complete stats
            if ((target === 'tab-gear' || target === 'tab-cyberware') && !isStatsComplete()) {
                alert('Você deve definir todos os 9 atributos iniciais antes de acessar Equipamento ou Implantes Cibernéticos.');
                return;
            }
            
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(target).classList.add('active');
        };
    });

    function updateTabStates() {
        const statsComplete = isStatsComplete();
        const gearTab = document.querySelector('[data-tab="tab-gear"]');
        const cyberwareTab = document.querySelector('[data-tab="tab-cyberware"]');
        
        if (statsComplete) {
            gearTab.classList.remove('disabled');
            cyberwareTab.classList.remove('disabled');
        } else {
            gearTab.classList.add('disabled');
            cyberwareTab.classList.add('disabled');
        }
    }

    // Initialize tab states
    updateTabStates();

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

        // Auto-calculate VIT and MTC based on TCO (body)
        const vitEl = document.getElementById('stat-vit');
        const btmEl = document.getElementById('stat-btm');
        
        let vit = body;
        if (vitEl) vitEl.value = vit;
        
        if (btmEl) {
            let btm = 0;
            if (vit <= 2) btm = 0;
            else if (vit <= 4) btm = -1;
            else if (vit <= 7) btm = -2;
            else if (vit <= 9) btm = -3;
            else if (vit === 10) btm = -4;
            else btm = -5; // Modifications > 10
            
            btmEl.value = btm;
        }

        // Auto-calculate Humanity: Base 100 - (PH dos implantes)
        const himEl = document.getElementById('char-him');
        if (himEl) {
            let humanity = 100;

            // Subtract PH from body-part implants (stored in the character object)
            if (currentCharId) {
                const charObj = characters.find(c => c.id === currentCharId);
                if (charObj) humanity -= (parseFloat(charObj.totalCyberPH) || 0);
            }
            himEl.value = humanity;
        }


        updateTabStates();
        updateHealthBar();
    }

    function updateHealthBar() {
        const bodyEl = document.getElementById('stat-body');
        const currentHpEl = document.getElementById('char-current-hp');
        const maxHpValEl = document.getElementById('max-hp-val');
        const hearts = document.querySelectorAll('#heart-container .heart');
        
        if (!bodyEl || !currentHpEl || !maxHpValEl) return;
        
        const body = parseInt(bodyEl.value) || 0;
        
        const prevBody = parseInt(bodyEl.dataset.prevBody);
        if (!isNaN(prevBody) && prevBody !== body) {
            currentHpEl.value = body * 5;
        }
        bodyEl.dataset.prevBody = body;

        const maxHp = body * 5;
        maxHpValEl.innerText = maxHp;
        
        // Auto-fix current HP if it's over max HP, or if missing
        let currentHp = parseInt(currentHpEl.value);
        if (isNaN(currentHp)) {
            currentHp = maxHp;
            currentHpEl.value = maxHp;
        } else if (currentHp > maxHp) {
            currentHp = maxHp;
            currentHpEl.value = currentHp;
        }
        
        const percentage = maxHp > 0 ? (currentHp / maxHp) : 0;
        
        let activeHearts = 0;
        if (currentHp <= 0) activeHearts = 0;
        else if (percentage > 0.75) activeHearts = 4;
        else if (percentage > 0.50) activeHearts = 3;
        else if (percentage > 0.25) activeHearts = 2;
        else activeHearts = 1;
        
        hearts.forEach((heart, index) => {
            if (index < activeHearts) {
                heart.style.color = 'var(--red)';
                heart.style.opacity = '1';
                heart.style.filter = 'drop-shadow(0 0 5px var(--red))';
            } else {
                heart.style.color = '#333';
                heart.style.opacity = '0.4';
                heart.style.filter = 'none';
            }
        });
        
        const label = currentHpEl.parentElement.previousElementSibling;
        if (currentHp <= 0 && maxHp > 0) {
            label.innerText = "VIDA (MORRENDO)";
            label.style.animation = "text-glitch 0.2s infinite";
        } else {
            label.innerText = "VIDA";
            label.style.animation = "none";
        }
    }

    function bindCyberwareEvents() {
        document.querySelectorAll('#cyberware-list input').forEach(input => {
            input.oninput = () => { 
                updateDerivedStats(); 
                saveCurrentCharacter(); 
            };
        });
    }

    function updateWeightCapacity() {
        const bodyEl = document.getElementById('stat-body');
        const maxWeightEl = document.getElementById('max-weight');
        const currentWeightEl = document.getElementById('current-weight');
        
        if (!bodyEl || !maxWeightEl || !currentWeightEl) return;
        
        const body = parseInt(bodyEl.value) || 0;
        const maxWeight = body * 10;
        
        let totalWeight = 0;
        document.querySelectorAll('#gear-list tr').forEach(row => {
            const inputs = row.querySelectorAll('input:not([type="file"])');
            if (inputs.length >= 4) {
                const qty = parseInt(inputs[2].value) || 0;
                const weight = parseFloat(inputs[3].value) || 0;
                totalWeight += (qty * weight);
            }
        });
        
        maxWeightEl.innerText = maxWeight;
        currentWeightEl.innerText = totalWeight.toFixed(1);
        
        if (totalWeight > maxWeight) {
            currentWeightEl.style.color = '#ff3333';
            currentWeightEl.parentElement.style.textShadow = '0 0 5px #ff3333';
        } else {
            currentWeightEl.style.color = 'inherit';
            currentWeightEl.parentElement.style.textShadow = '0 0 5px var(--neon-blue)';
        }
    }

    function bindGearEvents() {
        document.querySelectorAll('#gear-list input:not([type="file"])').forEach(input => {
            input.oninput = () => { 
                updateWeightCapacity(); 
                saveCurrentCharacter(); 
            };
        });
    }

    function bindItemImageEvent(input) {
        if (!input) return;
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const base64 = event.target.result;
                    const label = input.nextElementSibling;
                    if (label) {
                        label.innerHTML = `<img src="${base64}" style="width:100%;height:100%;object-fit:cover;">`;
                        label.style.border = 'none';
                    }
                    saveCurrentCharacter();
                };
                reader.readAsDataURL(file);
            }
        };
    }

    
    document.querySelectorAll('.stat-input').forEach(i => {
        i.addEventListener('change', () => {
            updateDerivedStats();
            renderDicePool();
            updateWeightCapacity();
        });
    });

    const rollBtn = document.getElementById('roll-attributes-btn');
    if (rollBtn) {
        rollBtn.onclick = () => {
            const char = characters.find(c => c.id === currentCharId);
            if (!char || char.diceRolled) return;
            
            char.diceRolled = true;
            char.dicePool = [];
            char.rerolledStats = {};
            for (let i = 0; i < 9; i++) {
                // Rola de 2 a 10 para evitar resultados iguais a 1
                char.dicePool.push(Math.floor(Math.random() * 9) + 2);
            }
            // Sort high to low for better UX
            char.dicePool.sort((a,b) => b - a);
            
            saveToDB();
            renderDicePool();
        };
    }

    function renderDicePool() {
        const char = characters.find(c => c.id === currentCharId);
        if (!char) return;

        const btn = document.getElementById('roll-attributes-btn');
        const panel = document.getElementById('dice-pool-panel');
        const poolDiv = document.getElementById('dice-pool');
        
        if (!char.diceRolled) {
            if (btn) {
                btn.disabled = false;
                btn.innerText = "GERAR ATRIBUTOS (9d10)";
                btn.style.opacity = "1";
            }
            if (panel) panel.style.display = 'none';
            document.querySelectorAll('.stat-box .reroll-btn').forEach(b => b.remove());
            return;
        }

        if (btn) {
            btn.disabled = true;
            btn.innerText = "ATRIBUTOS GERADOS";
            btn.style.opacity = "0.5";
        }

        let poolCopy = [...(char.dicePool || [])];
        let usedIndices = new Set();
        let filledCount = 0;

        document.querySelectorAll('.stat-input').forEach(input => {
            input.readOnly = false;
            const val = parseInt(input.value);
            if (!isNaN(val) && val > 0) {
                const idx = poolCopy.indexOf(val);
                if (idx !== -1) {
                    filledCount++;
                    usedIndices.add(idx);
                    poolCopy[idx] = -1;
                } else {
                    input.value = '';
                    alert(`O valor ${val} não está disponível no seu Pool de Dados!`);
                    updateDerivedStats(); // recalcula sem o valor inválido
                }
            }
        });

        if (poolDiv) {
            poolDiv.innerHTML = '';
            (char.dicePool || []).forEach((val, i) => {
                const die = document.createElement('div');
                die.className = 'die-value';
                if (usedIndices.has(i)) die.classList.add('used');
                die.innerText = val;
                poolDiv.appendChild(die);
            });
        }

        document.querySelectorAll('.stat-box .reroll-btn').forEach(b => b.remove());
        
        if (filledCount >= 9) {
            if (panel) panel.style.display = 'none';
            
            char.rerolledStats = char.rerolledStats || {};
            document.querySelectorAll('.stat-input').forEach(input => {
                input.readOnly = true;
                const val = parseInt(input.value) || 0;
                if (val === 1 && !char.rerolledStats[input.id]) {
                    const rBtn = document.createElement('button');
                    rBtn.className = 'reroll-btn';
                    rBtn.innerText = 'REROLL';
                    rBtn.onclick = () => {
                        const newRoll = Math.floor(Math.random() * 9) + 2;
                        input.value = newRoll;
                        char.rerolledStats[input.id] = true;
                        
                        // force save current stats explicitly just in case
                        if (!char.stats) char.stats = {};
                        char.stats[input.id] = newRoll.toString();
                        
                        saveCurrentCharacter();
                        updateDerivedStats();
                        renderDicePool();
                        alert(`Reroll [${input.parentElement.querySelector('label').innerText}]: Novo resultado foi ${newRoll}!`);
                    };
                    input.parentElement.appendChild(rBtn);
                }
            });
        } else {
            if (panel) panel.style.display = 'block';
        }
    }

    // --- ADD ROW BUTTONS (usando event delegation para funcionar mesmo com clonagem) ---
    document.addEventListener('click', (e) => {
        // Checar se o clique foi em um botão com data-target
        let btn = e.target;
        if (btn.tagName !== 'BUTTON') {
            btn = btn.closest('button');
        }
        if (!btn || !btn.hasAttribute('data-target')) return;

        const targetId = btn.dataset.target;
        const tbody = document.getElementById(targetId);
        if (!tbody) return;

        const row = document.createElement('tr');
        if (targetId === 'cyberware-list') {
            row.innerHTML = `<td><input type="text"></td><td><input type="number" value="0"></td><td><input type="number" value="0"></td><td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); updateDerivedStats(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>`;
        } else if (targetId === 'weapons-list') {
            const uniqueId = 'img-w-' + Math.random().toString(36).substr(2, 9);
            row.innerHTML = `
            <td style="width:40px; text-align:center;">
                <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:1px dashed #444;cursor:pointer;overflow:hidden;color:#888;">+</label>
            </td>
            <td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>`;
        } else if (targetId === 'gear-list') {
            const uniqueId = 'img-g-' + Math.random().toString(36).substr(2, 9);
            row.innerHTML = `
            <td style="width:40px; text-align:center;">
                <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:1px dashed #444;cursor:pointer;overflow:hidden;color:#888;">+</label>
            </td>
            <td><input type="text"></td><td><input type="text"></td><td><input type="number" value="1"></td><td><input type="number" value="0"></td><td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); updateWeightCapacity(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>`;
        } else if (targetId === 'programs-list') {
            const uniqueId = 'img-p-' + Math.random().toString(36).substr(2, 9);
            row.innerHTML = `
            <td style="width:40px; text-align:center;">
                <input type="file" accept="image/png, image/jpeg" style="display:none;" id="${uniqueId}">
                <label for="${uniqueId}" class="img-preview-label" style="display:inline-block;width:30px;height:30px;text-align:center;line-height:30px;border:1px dashed #444;cursor:pointer;overflow:hidden;color:#888;">+</label>
            </td>
            <td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td><td><input type="number" value="0"></td><td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove(); saveCurrentCharacter();" style="margin:0;padding:2px 5px">X</button></td>`;
        } else if (targetId === 'lp-events-list') {
            row.innerHTML = `<td><input type="text" placeholder="Idade/Data"></td><td><input type="text" placeholder="O que aconteceu?"></td><td><button class="add-row-btn danger-btn" onclick="this.closest('tr').remove()" style="margin:0;padding:2px 5px">X</button></td>`;
        }
        tbody.appendChild(row);

        if (targetId === 'cyberware-list') {
            bindCyberwareEvents();
            updateDerivedStats();
            saveCurrentCharacter();
        } else if (targetId === 'gear-list') {
            bindItemImageEvent(row.querySelector('input[type="file"]'));
            bindGearEvents();
            updateWeightCapacity();
            // Vincular listeners aos inputs de texto/number para auto-save
            row.querySelectorAll('input:not([type="file"])').forEach(input => {
                input.addEventListener('input', () => {
                    updateWeightCapacity();
                    saveCurrentCharacter();
                });
                input.addEventListener('change', () => {
                    updateWeightCapacity();
                    saveCurrentCharacter();
                });
            });
            saveCurrentCharacter();
        } else if (targetId === 'weapons-list') {
            bindItemImageEvent(row.querySelector('input[type="file"]'));
            // Vincular listeners aos inputs de texto/number para auto-save
            row.querySelectorAll('input:not([type="file"])').forEach(input => {
                input.addEventListener('input', () => {
                    saveCurrentCharacter();
                });
                input.addEventListener('change', () => {
                    saveCurrentCharacter();
                });
            });
            saveCurrentCharacter();
        } else if (targetId === 'programs-list') {
            bindItemImageEvent(row.querySelector('input[type="file"]'));
            // Vincular listeners aos inputs de texto/number para auto-save
            row.querySelectorAll('input:not([type="file"])').forEach(input => {
                input.addEventListener('input', () => {
                    saveCurrentCharacter();
                });
                input.addEventListener('change', () => {
                    saveCurrentCharacter();
                });
            });
            saveCurrentCharacter();
        }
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

    // --- HACK MINIGAME ---
    const hackModal = document.getElementById('hack-modal');
    const hackTimerEl = document.getElementById('hack-timer');
    const hackTargetEl = document.getElementById('hack-sequence-target');
    const hackGridEl = document.getElementById('hack-grid');
    const hackDifficultyEl = document.getElementById('hack-difficulty');
    const matrixCanvas = document.getElementById('matrix-canvas');
    const glitchError = document.getElementById('glitch-error');

    let hackTimer;
    let timeRemaining = 30.0;
    let targetSequence = [];
    let currentStep = 0;
    const codes = ["1C", "55", "BD", "E9", "FF", "7A"];

    // Usar event delegation para capturar cliques no botão de hack (mesmo quando clonado)
    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'hack-btn') {
            startHackMinigame();
        }
    });

    function startHackMinigame() {
        if (!hackModal || !hackGridEl) return;
        hackModal.style.display = 'flex';
        matrixCanvas.style.display = 'none';
        glitchError.style.display = 'none';
        
        const gatewayInput = document.getElementById('deck-gateway');
        let gateway = 1;
        if (gatewayInput) {
            gateway = parseInt(gatewayInput.value);
            if (isNaN(gateway) || gateway < 1) gateway = 1;
            if (gateway > 10) gateway = 10;
        }
        
        // Gateway 1 (hardest): 10 buttons in 20 seconds
        // Gateway 10 (easiest): 3 buttons in 60 seconds
        // Linear interpolation
        let sequenceLength = Math.max(3, Math.round(10 - ((gateway - 1) * 7.0 / 9.0)));
        timeRemaining = 20.0 + ((gateway - 1) * (40.0 / 9.0));
        
        let diffLabel = "";
        if (gateway === 1) {
            diffLabel = "DESTRUIDOR";
        } else if (gateway <= 3) {
            diffLabel = "MUITO DIFÍCIL";
        } else if (gateway <= 5) {
            diffLabel = "DIFÍCIL";
        } else if (gateway <= 7) {
            diffLabel = "MÉDIO";
        } else if (gateway <= 9) {
            diffLabel = "FÁCIL";
        } else {
            diffLabel = "MUITO FÁCIL";
        } 
        
        let diffText = `PORTÃO ${gateway}/10: ${diffLabel}`;
        if(hackDifficultyEl) hackDifficultyEl.innerText = diffText;
        
        targetSequence = [];
        for (let i = 0; i < sequenceLength; i++) {
            targetSequence.push(codes[Math.floor(Math.random() * codes.length)]);
        }
        
        renderTargetSequence();
        currentStep = 0;
        
        let gridSize = gateway <= 3 ? 25 : 16;
        hackGridEl.style.gridTemplateColumns = gateway <= 3 ? "repeat(5, 1fr)" : "repeat(4, 1fr)";
        hackGridEl.innerHTML = '';
        
        let pool = [...targetSequence];
        while (pool.length < gridSize) {
            pool.push(codes[Math.floor(Math.random() * codes.length)]);
        }
        pool.sort(() => Math.random() - 0.5); // Shuffle
        
        pool.forEach(code => {
            const node = document.createElement('div');
            node.className = 'hack-node';
            node.innerText = code;
            node.onclick = () => handleNodeClick(node, code);
            hackGridEl.appendChild(node);
        });
        
        hackTimerEl.innerText = timeRemaining.toFixed(2) + "s";
        
        clearInterval(hackTimer);
        let lastTime = performance.now();
        hackTimer = setInterval(() => {
            let now = performance.now();
            timeRemaining -= (now - lastTime) / 1000;
            lastTime = now;
            if (timeRemaining <= 0) {
                timeRemaining = 0;
                hackTimerEl.innerText = "0.00s";
                failHack();
            } else {
                hackTimerEl.innerText = timeRemaining.toFixed(2) + "s";
                if (timeRemaining < 10.0) hackTimerEl.style.color = '#ff003c';
                else hackTimerEl.style.color = 'var(--red)';
            }
        }, 50);
    }

    function renderTargetSequence() {
        const arr = [...targetSequence];
        for(let i=0; i<currentStep; i++) {
            arr[i] = `<span style="color:var(--cyan);text-shadow:0 0 5px var(--cyan);border-color:var(--cyan);">${arr[i]}</span>`;
        }
        if(currentStep < arr.length) {
            arr[currentStep] = `<span style="border-color:var(--yellow); color:var(--yellow);">${arr[currentStep]}</span>`;
        }
        hackTargetEl.innerHTML = arr.join(" ");
    }

    function handleNodeClick(node, code) {
        if (node.classList.contains('disabled')) return;
        
        if (code === targetSequence[currentStep]) {
            node.classList.add('active');
            node.classList.add('disabled');
            
            currentStep++;
            renderTargetSequence();
            
            if (currentStep >= targetSequence.length) {
                winHack();
            }
        } else {
            failHack();
            node.style.background = '#ff003c';
            node.style.color = '#fff';
            node.style.borderColor = '#ff003c';
        }
    }

    function failHack() {
        clearInterval(hackTimer);
        hackModal.style.display = 'none';
        glitchError.style.display = 'flex';
        
        setTimeout(() => {
            glitchError.style.display = 'none';
        }, 4000);
    }

    function winHack() {
        clearInterval(hackTimer);
        hackModal.style.display = 'none';
        matrixCanvas.style.display = 'block';
        startMatrixRain();
        
        setTimeout(() => {
            stopMatrixRain();
            matrixCanvas.style.display = 'none';
        }, 5000);
    }

    let matrixInterval;
    function startMatrixRain() {
        const ctx = matrixCanvas.getContext('2d');
        matrixCanvas.width = window.innerWidth;
        matrixCanvas.height = window.innerHeight;
        
        const chars = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ'.split('');
        const fontSize = 16;
        const columns = matrixCanvas.width / fontSize;
        const drops = [];
        for (let x = 0; x < columns; x++) drops[x] = 1;
        
        if(matrixInterval) clearInterval(matrixInterval);
        matrixInterval = setInterval(() => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
            
            ctx.fillStyle = '#0F0';
            ctx.font = fontSize + 'px monospace';
            
            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);
                
                if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975)
                    drops[i] = 0;
                drops[i]++;
            }
        }, 33);
    }

    function stopMatrixRain() {
        if(matrixInterval) clearInterval(matrixInterval);
    }

    // =============================================
    // IMPLANTES CIBERNÉTICOS - BODY SKELETON
    // =============================================

    const BODY_PARTS_LABELS = {
        'cabeca':          'Cabeça',
        'olho-direito':    'Olho Direito',
        'olho-esquerdo':   'Olho Esquerdo',
        'torax':           'Tórax',
        'braco-direito':   'Braço Direito',
        'mao-direita':     'Mão Direita',
        'braco-esquerdo':  'Braço Esquerdo',
        'mao-esquerda':    'Mão Esquerda',
        'perna-direita':   'Perna Direita',
        'perna-esquerda':  'Perna Esquerda'
    };

    let selectedBodyPart = null;

    function getCharImplants() {
        const char = characters.find(c => c.id === currentCharId);
        if (!char) return {};
        if (!char.cyberware_by_part) char.cyberware_by_part = {};
        return char.cyberware_by_part;
    }

    function saveImplantsToDB() {
        const char = characters.find(c => c.id === currentCharId);
        if (!char) return;
        // Also recalculate global PH for humanity (from all parts combined)
        let totalPH = 0;
        Object.values(char.cyberware_by_part || {}).forEach(partList => {
            partList.forEach(imp => {
                totalPH += (parseFloat(imp.ph) || 0);
            });
        });
        
        // Incluir também as cibernéticas instaladas por parte do corpo
        if (char.cyberware_by_body_part) {
            Object.values(char.cyberware_by_body_part).forEach(cyberwareIds => {
                cyberwareIds.forEach(cyberwareId => {
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                        totalPH += ph;
                    }
                });
            });
        }
        
        char.totalCyberPH = totalPH;
        updateImplantHumanityUI();
        saveToDB();
        // Re-run humanity update
        updateDerivedStats();
        updateBodyPartHighlights();
    }

    function updateImplantHumanityUI() {
        const humanityEl = document.getElementById('implant-humanity-val');
        if (!humanityEl) return;
        if (!currentCharId) {
            humanityEl.textContent = '100';
            return;
        }
        const char = characters.find(c => c.id === currentCharId);
        const totalPH = parseFloat(char?.totalCyberPH) || 0;
        const humanity = 100 - totalPH;
        humanityEl.textContent = humanity.toFixed(1);
    }

    function renderImplantPanel(partKey) {
        clearCyberwareDetails();
        const titleEl = document.getElementById('selected-part-title');
        const addBtn = document.getElementById('add-implant-btn');
        const listContainer = document.getElementById('implant-list-container');
        const listBody = document.getElementById('implant-list-body');
        const hintEl = document.getElementById('implant-panel-hint');
        const totalsEl = document.getElementById('implant-totals');
        const totalPhEl = document.getElementById('total-ph-val');
        const emptyMsg = document.getElementById('implant-empty-msg');
        const detailPanel = document.querySelector('.implant-detail-panel');

        if (!partKey) {
            titleEl.textContent = 'SELECIONE UMA PARTE';
            addBtn.style.display = 'none';
            listContainer.style.display = 'none';
            hintEl.style.display = 'block';
            totalsEl.style.display = 'none';
            return;
        }

        // Se for cabeça, mostrar conteúdo de implantes PRIMEIRO + aba de ciberterminal depois
        if (partKey === 'cabeca') {
            titleEl.textContent = 'CABEÇA - FICHA DE CIBERTERMINAL';
            hintEl.style.display = 'none';

            // Remover conteúdo antigo de ciberterminal
            const existingDeckClone = detailPanel.querySelector('.netrunner-deck-clone');
            if (existingDeckClone) {
                existingDeckClone.remove();
            }

            // Preparar a seção de implantes PRIMEIRO
            addBtn.style.display = 'inline-block';
            listContainer.style.display = 'block';
            totalsEl.style.display = 'flex';

            updateImplantHumanityUI();

            const implants = getCharImplants()[partKey] || [];
            listBody.innerHTML = '';

            // Incluir TAMBÉM as cibernéticas automáticas do novo sistema (cyberware_installed)
            const char = characters.find(c => c.id === currentCharId);
            let allImplants = [...implants]; // Cópia dos implantes legados
            
            // Adicionar cibernéticas automáticas que estão nesta parte específica do corpo
            if (char && char.cyberware_by_body_part && char.cyberware_by_body_part[partKey]) {
                char.cyberware_by_body_part[partKey].forEach(cyberwareId => {
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                        allImplants.push({
                            id: `auto_${cyberwareId}`,
                            name: cyberware.name,
                            ph: ph,
                            price: cyberware.price,
                            isAutomatic: true,
                            cyberwareId: cyberwareId
                        });
                    }
                });
            }

            // Criar um título para a seção de implantes
            const implantsTitle = document.createElement('h3');
            implantsTitle.textContent = 'IMPLANTES CIBERNÉTICOS DA CABEÇA';
            implantsTitle.style.marginTop = '0px';
            implantsTitle.style.marginBottom = '10px';
            
            const existingTitle = listContainer.querySelector('h3');
            if (!existingTitle) {
                listContainer.insertBefore(implantsTitle, listContainer.querySelector('table'));
            }

            if (allImplants.length === 0) {
                emptyMsg.style.display = 'block';
            } else {
                emptyMsg.style.display = 'none';
                allImplants.forEach((imp, idx) => {
                    const row = document.createElement('tr');
                    const ph = imp.ph || 0;
                    const description = imp.description || '-';
                    
                    // Implantes automáticos mostram de forma diferente (visualmente bloqueados)
                    if (imp.isAutomatic) {
                        row.innerHTML = `
                            <td style="opacity: 0.8;"><strong>${imp.name}</strong> <span style="font-size:0.8em;color:#0f0">(Automático)</span></td>
                            <td style="opacity: 0.8; font-size: 0.85em;">${description}</td>
                            <td style="opacity: 0.8;"><strong>${ph}</strong></td>
                            <td style="opacity: 0.8;"><strong>${imp.price || 0}€$</strong></td>
                            <td><button class="add-row-btn danger-btn" onclick="removeCyberwareFromList(this, '${imp.cyberwareId}', ${ph});" style="margin:0;padding:2px 6px;border-color:var(--red);color:var(--red)">X</button></td>
                        `;
                        row.style.cursor = 'pointer';
                        row.addEventListener('click', (event) => {
                            if (event.target.closest('button')) return;
                            const cyberware = getCyberware(imp.cyberwareId);
                            if (cyberware) {
                                showCyberwareDetails(cyberware);
                            }
                        });
                    } else {
                        // Implantes manuais (legados)
                        row.innerHTML = `
                            <td><input type="text" value="${imp.name || ''}" placeholder="Nome do implante" data-idx="${idx}" data-field="name"></td>
                            <td><input type="text" value="${imp.description || ''}" placeholder="Descrição" data-idx="${idx}" data-field="description" style="width:100%"></td>
                            <td><input type="number" value="${imp.ph || 0}" style="width:60px" data-idx="${idx}" data-field="ph"></td>
                            <td><input type="number" value="${imp.price || 0}" style="width:90px" data-idx="${idx}" data-field="price"></td>
                            <td><button class="add-row-btn danger-btn" data-remove-idx="${idx}" style="margin:0;padding:2px 6px;border-color:var(--red);color:var(--red)">X</button></td>
                        `;
                        
                        // Input change events para implantes manuais
                        row.querySelectorAll('input').forEach(input => {
                            input.addEventListener('input', () => {
                                const i = parseInt(input.dataset.idx);
                                const field = input.dataset.field;
                                const parts = getCharImplants();
                                if (parts[partKey] && parts[partKey][i] !== undefined) {
                                    parts[partKey][i][field] = input.value;
                                    saveImplantsToDB();
                                    updateImplantTotal(partKey);
                                }
                            });
                        });
                        
                        // Remove button para implantes manuais
                        row.querySelector('[data-remove-idx]').addEventListener('click', () => {
                            const i = parseInt(row.querySelector('[data-remove-idx]').dataset.removeIdx);
                            const parts = getCharImplants();
                            if (parts[partKey]) {
                                parts[partKey].splice(i, 1);
                                saveImplantsToDB();
                                renderImplantPanel(partKey);
                            }
                        });
                    }
                    
                    listBody.appendChild(row);
                });
            }

            updateImplantTotal(partKey);

            // Inicializar seletor de cibernéticas para esta parte específica
            initializeCyberwareSelector(partKey);

            // Reposicionar totalsEl ANTES da ficha de ciberterminal
            if (totalsEl && listContainer) {
                // Mover o elemento de totais para depois do listContainer
                listContainer.parentNode.insertBefore(totalsEl, listContainer.nextSibling);
                // Adicionar espaçamento
                totalsEl.style.marginTop = '20px';
                totalsEl.style.paddingTop = '15px';
                totalsEl.style.borderTop = '1px solid var(--neon-blue)';
            }

            // AGORA inserir a ficha de ciberterminal DEPOIS dos totais
            const tabNetContent = document.getElementById('tab-net');
            if (tabNetContent) {
                // Criar um clone do conteúdo
                const clonedContent = tabNetContent.cloneNode(true);
                // Remover o ID para evitar duplicatas
                clonedContent.id = '';
                
                const wrapper = document.createElement('div');
                wrapper.className = 'netrunner-deck-clone';
                wrapper.style.width = '100%';
                wrapper.style.marginTop = '30px';
                wrapper.style.borderTop = '1px solid var(--neon-blue)';
                wrapper.style.paddingTop = '20px';
                
                // Copiar o section netrunner-deck
                const deckSection = clonedContent.querySelector('.netrunner-deck');
                if (deckSection) {
                    // Remover IDs conflitantes dos elementos dentro do clone
                    // para que getElementById no save sempre peque o original (que é a fonte da verdade)
                    // Ao invés disso, usaremos event listeners para sincronizar
                    const conflictingIds = ['deck-model', 'deck-cpu', 'deck-price', 'deck-datawall', 
                                          'deck-gateway', 'deck-speed', 'deck-memory'];
                    
                    conflictingIds.forEach(id => {
                        const el = deckSection.querySelector(`[id="${id}"]`);
                        if (el) {
                            el.removeAttribute('id');
                            // Adicionar um data-attribute para referência
                            el.dataset.originalId = id;
                        }
                    });
                    
                    // Adicionar classe para identificar que é um clone
                    deckSection.classList.add('deck-clone');
                    
                    // SINCRONIZAÇÃO: Após inserir, copiar valores do original para o clone
                    const finalizeCloneSync = () => {
                        setTimeout(() => {
                            // Copiar valores de cada input original para seu correspondente no clone
                            conflictingIds.forEach(id => {
                                const origEl = document.getElementById(id);
                                const cloneEl = deckSection.querySelector(`[data-original-id="${id}"]`);
                                if (origEl && cloneEl) {
                                    cloneEl.value = origEl.value;
                                }
                            });
                            
                            // Sincronizar radio buttons também
                            const origTypeChecked = document.querySelector('input[name="deck-type"]:checked');
                            if (origTypeChecked) {
                                const cloneType = deckSection.querySelector(`input[name="deck-type"][value="${origTypeChecked.value}"]`);
                                if (cloneType) cloneType.checked = true;
                            }
                            
                            const origPeriphChecked = document.querySelector('input[name="deck-periph"]:checked');
                            if (origPeriphChecked) {
                                const clonePeriphtype = deckSection.querySelector(`input[name="deck-periph"][value="${origPeriphChecked.value}"]`);
                                if (clonePeriphtype) clonePeriphtype.checked = true;
                            }
                            
                            // Adicionar listeners para sincronizar AMBAS as direções
                            deckSection.querySelectorAll('[data-original-id]').forEach(cloneInput => {
                                cloneInput.addEventListener('change', () => {
                                    const origId = cloneInput.dataset.originalId;
                                    const origEl = document.getElementById(origId);
                                    if (origEl) {
                                        origEl.value = cloneInput.value;
                                    }
                                    saveCurrentCharacter();
                                });
                                cloneInput.addEventListener('input', () => {
                                    const origId = cloneInput.dataset.originalId;
                                    const origEl = document.getElementById(origId);
                                    if (origEl) {
                                        origEl.value = cloneInput.value;
                                    }
                                });
                            });
                            
                            // Sincronizar radio buttons do clone de volta ao original
                            deckSection.querySelectorAll('input[name="deck-type"]').forEach(radio => {
                                radio.addEventListener('change', () => {
                                    const origRadio = document.querySelector(`input[name="deck-type"][value="${radio.value}"]`);
                                    if (origRadio && origRadio !== radio) {
                                        origRadio.checked = true;
                                    }
                                    saveCurrentCharacter();
                                });
                            });
                            
                            deckSection.querySelectorAll('input[name="deck-periph"]').forEach(radio => {
                                radio.addEventListener('change', () => {
                                    const origRadio = document.querySelector(`input[name="deck-periph"][value="${radio.value}"]`);
                                    if (origRadio && origRadio !== radio) {
                                        origRadio.checked = true;
                                    }
                                    saveCurrentCharacter();
                                });
                            });
                        }, 10);
                    };
                    
                    wrapper.appendChild(deckSection);
                    finalizeCloneSync();
                }
                
                // Inserir DEPOIS dos totals (após o totalsEl)
                if (totalsEl) {
                    totalsEl.parentNode.insertBefore(wrapper, totalsEl.nextSibling);
                } else if (listContainer) {
                    listContainer.parentNode.insertBefore(wrapper, listContainer.nextSibling);
                } else {
                    const panelHeader = detailPanel.querySelector('.implant-panel-header');
                    if (panelHeader && panelHeader.nextSibling) {
                        detailPanel.insertBefore(wrapper, panelHeader.nextSibling);
                    } else if (panelHeader) {
                        detailPanel.appendChild(wrapper);
                    }
                }
            }
            return;
        }

        const label = BODY_PARTS_LABELS[partKey] || partKey;
        titleEl.textContent = label.toUpperCase();
        addBtn.style.display = 'inline-block';
        listContainer.style.display = 'block';
        hintEl.style.display = 'none';
        totalsEl.style.display = 'flex';

        // Remover conteúdo de ciberterminal se estava lá
        const existingDeckClone = detailPanel.querySelector('.netrunner-deck-clone');
        if (existingDeckClone) {
            existingDeckClone.remove();
        }

        // Keep the humanity UI synced with the global PH from all implant parts.
        updateImplantHumanityUI();

        const implants = getCharImplants()[partKey] || [];
        listBody.innerHTML = '';

        // Incluir TAMBÉM as cibernéticas automáticas do novo sistema (cyberware_installed)
        const char = characters.find(c => c.id === currentCharId);
        let allImplants = [...implants]; // Cópia dos implantes legados
        
        // Adicionar cibernéticas automáticas que estão nesta parte específica do corpo
        if (char && char.cyberware_by_body_part && char.cyberware_by_body_part[partKey]) {
            char.cyberware_by_body_part[partKey].forEach(cyberwareId => {
                const cyberware = getCyberware(cyberwareId);
                if (cyberware) {
                    const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                    allImplants.push({
                        id: `auto_${cyberwareId}`,
                        name: cyberware.name,
                        ph: ph,
                        price: cyberware.price,
                        isAutomatic: true,
                        cyberwareId: cyberwareId
                    });
                }
            });
        }

        if (allImplants.length === 0) {
            emptyMsg.style.display = 'block';
        } else {
            emptyMsg.style.display = 'none';
            allImplants.forEach((imp, idx) => {
                const row = document.createElement('tr');
                const ph = imp.ph || 0;
                const description = imp.description || '-';
                
                // Implantes automáticos (cibernéticas) mostram de forma diferente
                if (imp.isAutomatic) {
                    row.innerHTML = `
                        <td style="opacity: 0.8;"><strong>${imp.name}</strong> <span style="font-size:0.8em;color:#0f0">(Automático)</span></td>
                        <td style="opacity: 0.8; font-size: 0.85em;">${description}</td>
                        <td style="opacity: 0.8;"><strong>${ph}</strong></td>
                        <td style="opacity: 0.8;"><strong>${imp.price || 0}€$</strong></td>
                        <td><button class="add-row-btn danger-btn" onclick="removeCyberwareFromList(this, '${imp.cyberwareId}', ${ph});" style="margin:0;padding:2px 6px;border-color:var(--red);color:var(--red)">X</button></td>
                    `;
                    row.style.cursor = 'pointer';
                    row.addEventListener('click', (event) => {
                        if (event.target.closest('button')) return;
                        const cyberware = getCyberware(imp.cyberwareId);
                        if (cyberware) {
                            showCyberwareDetails(cyberware);
                        }
                    });
                } else {
                    // Implantes manuais (legados)
                    row.innerHTML = `
                        <td><input type="text" value="${imp.name || ''}" placeholder="Nome do implante" data-idx="${idx}" data-field="name"></td>
                        <td><input type="text" value="${imp.description || ''}" placeholder="Descrição" data-idx="${idx}" data-field="description" style="width:100%"></td>
                        <td><input type="number" value="${imp.ph || 0}" style="width:60px" data-idx="${idx}" data-field="ph"></td>
                        <td><input type="number" value="${imp.price || 0}" style="width:90px" data-idx="${idx}" data-field="price"></td>
                        <td><button class="add-row-btn danger-btn" data-remove-idx="${idx}" style="margin:0;padding:2px 6px;border-color:var(--red);color:var(--red)">X</button></td>
                    `;
                    
                    // Input change events para implantes manuais
                    row.querySelectorAll('input').forEach(input => {
                        input.addEventListener('input', () => {
                            const i = parseInt(input.dataset.idx);
                            const field = input.dataset.field;
                            const parts = getCharImplants();
                            if (parts[partKey] && parts[partKey][i] !== undefined) {
                                parts[partKey][i][field] = input.value;
                                saveImplantsToDB();
                                updateImplantTotal(partKey);
                            }
                        });
                    });
                    
                    // Remove button para implantes manuais
                    row.querySelector('[data-remove-idx]').addEventListener('click', () => {
                        const i = parseInt(row.querySelector('[data-remove-idx]').dataset.removeIdx);
                        const parts = getCharImplants();
                        if (parts[partKey]) {
                            parts[partKey].splice(i, 1);
                            saveImplantsToDB();
                            renderImplantPanel(partKey);
                        }
                    });
                }
                
                listBody.appendChild(row);
            });
        }

        updateImplantTotal(partKey);

        // Inicializar seletor de cibernéticas para esta parte específica
        initializeCyberwareSelector(partKey);
    }

    function updateImplantTotal(partKey) {
        const totalPhEl = document.getElementById('total-ph-val');
        if (!totalPhEl) return;
        
        // Total global (todas as partes) para manter coerência com o cálculo de Humanidade
        // Isso inclui TANTO implantes legados QUANTO cibernéticas automáticas
        const byPart = getCharImplants() || {};
        let total = 0;
        
        // Somar implantes legados
        Object.values(byPart).forEach(implants => {
            implants.forEach(imp => {
                total += (parseFloat(imp.ph) || 0);
            });
        });
        
        // Somar cibernéticas automáticas (estrutura antiga)
        const char = characters.find(c => c.id === currentCharId);
        if (char && char.cyberware_installed && char.cyberware_installed.length > 0) {
            char.cyberware_installed.forEach(cyberwareId => {
                const cyberware = getCyberware(cyberwareId);
                if (cyberware) {
                    const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                    total += ph;
                }
            });
        }
        
        // Somar cibernéticas da nova estrutura por parte do corpo
        if (char && char.cyberware_by_body_part) {
            Object.values(char.cyberware_by_body_part).forEach(cyberwareIds => {
                cyberwareIds.forEach(cyberwareId => {
                    const cyberware = getCyberware(cyberwareId);
                    if (cyberware) {
                        const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
                        total += ph;
                    }
                });
            });
        }
        
        totalPhEl.textContent = total.toFixed(1);
    }

    function updateBodyPartHighlights() {
        const implants = getCharImplants();
        document.querySelectorAll('#body-skeleton-overlay .body-part').forEach(el => {
            const part = el.dataset.part;
            const hasList = implants[part] && implants[part].length > 0;
            el.classList.toggle('has-implants', hasList);
        });
    }

    let bodySkeletonInitialized = false;

    function initBodySkeleton() {
        const overlay = document.getElementById('body-skeleton-overlay');
        if (!overlay || bodySkeletonInitialized) return;
        
        bodySkeletonInitialized = true;

        overlay.querySelectorAll('.body-part').forEach(part => {
            part.addEventListener('click', () => {
                if (!currentCharId) return;

                // Deactivate all
                overlay.querySelectorAll('.body-part').forEach(p => p.classList.remove('active'));
                
                const partKey = part.dataset.part;
                if (selectedBodyPart === partKey) {
                    // Toggle off
                    selectedBodyPart = null;
                    renderImplantPanel(null);
                } else {
                    selectedBodyPart = partKey;
                    part.classList.add('active');
                    renderImplantPanel(partKey);
                }
            });
        });

        const addImplantBtn = document.getElementById('add-implant-btn');
        if (addImplantBtn) {
            addImplantBtn.addEventListener('click', () => {
                if (!selectedBodyPart || !currentCharId) return;
                const parts = getCharImplants();
                if (!parts[selectedBodyPart]) parts[selectedBodyPart] = [];
                parts[selectedBodyPart].push({ name: '', ph: 0, price: 0 });
                saveImplantsToDB();
                renderImplantPanel(selectedBodyPart);
            });
        }

        const backBtn = document.getElementById('back-to-dash');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                // Reset skeleton selection on leaving char sheet
                selectedBodyPart = null;
                renderImplantPanel(null);
            });
        }
    }

    // We init the skeleton once the DOM is ready
    initBodySkeleton();

    // Hook into tab switching to refresh skeleton highlights
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', () => {
            if (tab.dataset.tab === 'tab-cyberware') {
                updateBodyPartHighlights();
                // Reset panel to current selection or empty
                renderImplantPanel(selectedBodyPart);
            }
        });
    });

    // Refresh the skeleton after opening a character (via char cards or new char button)
    document.getElementById('new-char-btn').addEventListener('click', () => {
        selectedBodyPart = null;
        setTimeout(() => { updateBodyPartHighlights(); renderImplantPanel(null); }, 100);
    });

    document.getElementById('char-list').addEventListener('click', () => {
        selectedBodyPart = null;
        setTimeout(() => { updateBodyPartHighlights(); renderImplantPanel(null); }, 150);
    });

}); // end DOMContentLoaded


