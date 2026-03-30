// Banco de Dados de Cibernéticas - Cyberpunk Red
// Com Efeitos Mecânicos Automáticos

const CYBERWARE_DATABASE = [
  // ============ CABEÇA / FACE / ESTRUTURA ============
  
  {
    id: "cyberjaw",
    name: "Cyberjaw (Mandíbula Cibernética)",
    location: "Cabeça",
    price: 1000,
    humanityCost: "2d6",
    description: "Mandíbula metálica reforçada.",
    effects: {
      skills: { "skill-intm": 2, "skill-tor": 1 },
      damage: 1,
      damageDice: "1d6"
    }
  },

  {
    id: "cyberteeth",
    name: "Cyberteeth (Dentes Cibernéticos)",
    location: "Cabeça",
    price: 500,
    humanityCost: "1d6",
    description: "Dentes artificiais reforçados.",
    effects: {
      skills: { "skill-intm": 1 },
      damage: 1,
      damageDice: "1d6"
    }
  },

  {
    id: "rippers",
    name: "Rippers (Dentes Arma)",
    location: "Cabeça",
    price: 1000,
    humanityCost: "2d6",
    description: "Dentes retráteis cortantes.",
    effects: {
      damageDice: "2d6",
      armor_ignore: "light"
    }
  },

  {
    id: "faceplate",
    name: "Faceplate (Placa Facial)",
    location: "Cabeça",
    price: 500,
    humanityCost: "1d6",
    description: "Placa facial substituível.",
    effects: {
      armor: 2,
      skills: { "skill-emp": -1 }
    }
  },

  {
    id: "cheek_sculpting",
    name: "Cheek Sculpting (Escultura Facial)",
    location: "Cabeça",
    price: 500,
    humanityCost: "0-1d6",
    description: "Alteração estética facial.",
    effects: {
      skills: { "skill-sed": 2, "skill-pers": 2 }
    }
  },

  // ============ OLHOS ============

  {
    id: "cybereye_base",
    name: "Cybereye (Base)",
    location: "Olhos",
    price: 100,
    humanityCost: "2d6",
    description: "Olho cibernético base. Permite upgrades.",
    effects: {}
  },

  {
    id: "kiroshi_optics",
    name: "Kiroshi Optics",
    location: "Olhos",
    price: 5000,
    humanityCost: "N/A",
    description: "Sistema avançado de visão.",
    effects: {
      skills: { "skill-not": 2, "skill-perc": 1 }
    }
  },

  {
    id: "low_light_infrared",
    name: "Low Light / Infrared",
    location: "Olhos",
    price: 1000,
    humanityCost: "1d6-2d6",
    description: "Visão noturna/térmica.",
    effects: {
      skills: { "skill-not": 2 },
      special: "ignora_escuridão"
    }
  },

  {
    id: "targeting_scope",
    name: "Targeting Scope",
    location: "Olhos",
    price: 500,
    humanityCost: "1d6",
    description: "Sistema de mira integrado.",
    effects: {
      skills: { "skill-curt": 2, "skill-fuz": 2, "skill-sub": 2 }
    }
  },

  {
    id: "anti_dazzle",
    name: "Anti-Dazzle",
    location: "Olhos",
    price: 100,
    humanityCost: "1d6/2",
    description: "Proteção contra luz intensa.",
    effects: {
      special: "imune_flash"
    }
  },

  {
    id: "chyron_display",
    name: "Chyron Display",
    location: "Olhos",
    price: 100,
    humanityCost: "1d6/2",
    description: "HUD visual com informações.",
    effects: {
      skills: { "skill-not": 1 }
    }
  },

  {
    id: "zoom",
    name: "Zoom",
    location: "Olhos",
    price: 500,
    humanityCost: "1d6",
    description: "Ampliação de visão.",
    effects: {
      skills: { "skill-not": 2 }
    }
  },

  // ============ BRAÇOS ============

  {
    id: "cyberarm",
    name: "Cyberarm (Braço Cibernético)",
    location: "Braços",
    price: 3000,
    humanityCost: "2d6",
    description: "Braço cibernético completo.",
    effects: {
      stats: { "stat-body": 1 },
      skills: { "skill-fort": 2 },
      hp: 5
    }
  },

  {
    id: "mantis_blades",
    name: "Mantis Blades",
    location: "Braços",
    price: 16000,
    humanityCost: "N/A",
    description: "Lâminas retráteis de alta precisão.",
    effects: {
      damageDice: "3d6",
      skills: { "skill-bri": 2 }
    }
  },

  {
    id: "wolvers",
    name: "Wolvers (Garras Retráteis)",
    location: "Braços",
    price: 2000,
    humanityCost: "2d6",
    description: "Garras retráteis cibernéticas.",
    effects: {
      damageDice: "2d6",
      skills: { "skill-bri": 1 }
    }
  },

  {
    id: "gorilla_arms",
    name: "Gorilla Arms (Braços Super Reforçados)",
    location: "Braços",
    price: 15000,
    humanityCost: "N/A",
    description: "Braços super reforçados para força excepcional.",
    effects: {
      stats: { "stat-body": 3 },
      skills: { "skill-fort": 4, "skill-bri": 2 }
    }
  },

  {
    id: "big_knucks",
    name: "Big Knucks (Punhos Reforçados)",
    location: "Braços",
    price: 500,
    humanityCost: "1d6",
    description: "Punhos reforçados.",
    effects: {
      damage: 2
    }
  },

  {
    id: "smartgun_link",
    name: "Smartgun Link",
    location: "Braços",
    price: 500,
    humanityCost: "1d6",
    description: "Interface neural com armas.",
    effects: {
      skills: { "skill-curt": 2, "skill-sub": 2, "skill-fuz": 2 }
    }
  },

  // ============ MÃOS ============

  {
    id: "finger_tools",
    name: "Finger Tools (Ferramentas Digitais)",
    location: "Mãos",
    price: 500,
    humanityCost: "1d6",
    description: "Ferramentas variadas embutidas nos dedos.",
    effects: {
      skills: { "skill-rep": 2, "skill-bas": 2 }
    }
  },

  {
    id: "monowire",
    name: "Monowire (Fio Monomolecular)",
    location: "Mãos",
    price: 15000,
    humanityCost: "N/A",
    description: "Fio cortante de alta precisão.",
    effects: {
      damageDice: "3d6",
      armor_ignore: "medium"
    }
  },

  {
    id: "grip_enhancers",
    name: "Grip Enhancers (Mejora de Aderência)",
    location: "Mãos",
    price: 500,
    humanityCost: "1d6",
    description: "Aderência aprimorada para escalada.",
    effects: {
      skills: { "skill-atl": 2, "skill-esc": 2 }
    }
  },

  // ============ PERNAS ============

  {
    id: "cyberleg",
    name: "Cyberleg (Perna Cibernética)",
    location: "Pernas",
    price: 2000,
    humanityCost: "2d6",
    description: "Perna cibernética completa.",
    effects: {
      stats: { "stat-ma": 1 },
      skills: { "skill-atl": 2 }
    }
  },

  {
    id: "jump_booster",
    name: "Jump Booster",
    location: "Pernas",
    price: 500,
    humanityCost: "1d6",
    description: "Sistema de salto aprimorado.",
    effects: {
      skills: { "skill-atl": 2 },
      special: "salto_dobrado"
    }
  },

  {
    id: "grip_foot",
    name: "Grip Foot (Pé Aderente)",
    location: "Pernas",
    price: 500,
    humanityCost: "1d6",
    description: "Pé com aderência para superfícies.",
    effects: {
      skills: { "skill-atl": 2, "skill-furt": 2 }
    }
  },

  {
    id: "reinforced_legs",
    name: "Reinforced Legs (Pernas Reforçadas)",
    location: "Pernas",
    price: 10000,
    humanityCost: "N/A",
    description: "Pernas reforçadas para maior resistência.",
    effects: {
      stats: { "stat-body": 2 },
      armor: 2,
      special: "imune_queda_leve"
    }
  },

  // ============ TÓRAX ============

  {
    id: "sandevistan",
    name: "Sandevistan (Acelerador Temporal)",
    location: "Tórax",
    price: 500,
    humanityCost: "2d6 (7d6)",
    description: "Aceleração temporal neural. Sistema mais invasivo do corpo.",
    effects: {
      stats: { "stat-ref": 3 },
      skills: { "skill-esq": 2 },
      special: "acao_extra"
    }
  },

  {
    id: "berserk_implant",
    name: "Berserk Implant (Implante de Fúria)",
    location: "Tórax",
    price: 1000,
    humanityCost: "2d6",
    description: "Ativa modo de fúria controlada.",
    effects: {
      stats: { "stat-body": 2 },
      skills: { "skill-fort": 4, "skill-resi": 3, "skill-not": -2 },
      hp: 5
    }
  },

  {
    id: "artificial_heart",
    name: "Artificial Heart (Coração Artificial)",
    location: "Tórax",
    price: 2000,
    humanityCost: "2d6",
    description: "Coração sintético de alta eficiência.",
    effects: {
      stats: { "stat-body": 1 },
      hp: 10
    }
  },

  {
    id: "air_supply",
    name: "Independent Air Supply",
    location: "Tórax",
    price: 1500,
    humanityCost: "2d6",
    description: "Reserva de oxigênio independente.",
    effects: {
      special: "imune_sufocamento"
    }
  },

  {
    id: "gills_implant",
    name: "Gills Implant (Brânquias)",
    location: "Tórax",
    price: 2000,
    humanityCost: "2d6",
    description: "Extração de oxigênio da água.",
    effects: {
      special: "respirar_agua"
    }
  },

  {
    id: "subdermal_armor",
    name: "Subdermal Armor (Armadura Subdérmica)",
    location: "Tórax",
    price: 5000,
    humanityCost: "2d6",
    description: "Armadura implantada sob a pele.",
    effects: {
      armor: 3
    }
  },

  {
    id: "auto_injector",
    name: "Auto Injector (Injetor Automático)",
    location: "Tórax",
    price: 100,
    humanityCost: "1d6",
    description: "Injeção automática de medicamentos/drogas.",
    effects: {
      special: "usar_drogas_semacao"
    }
  },

  {
    id: "appetite_controller",
    name: "Appetite Controller",
    location: "Tórax",
    price: 500,
    humanityCost: "2d6",
    description: "Controle metabólico avançado.",
    effects: {
      special: "ignora_fome"
    }
  }
];

// ============ FUNÇÕES AUXILIARES ============

// Calcular dano de humanidade a partir de notação de dados (1d6, 2d6, etc)
function parseHumanityCost(costString) {
  if (!costString || costString === "N/A") return 1; // Mínimo 1 PH
  
  // Trata variações como "1d6", "2d6", "1d6/2", "1d6-2d6", "2d6 (7d6)", etc
  const match = costString.match(/(\d+)d(\d+)/);
  if (!match) return 1; // Mínimo 1 PH
  
  const numDice = parseInt(match[1]);
  const diceSize = parseInt(match[2]);
  
  // Simula o roll: (mínimo + máximo) / 2, arredondado para cima
  // Exemplo: 1d6 = (1+6)/2 = 3.5 → 4
  // Exemplo: 2d6 = (2+12)/2 = 7
  const minRoll = numDice * 1;
  const maxRoll = numDice * diceSize;
  const avgRoll = Math.ceil((minRoll + maxRoll) / 2);
  
  return Math.max(1, avgRoll); // Garantir mínimo 1
}

// Mapear localizações de cibernéticas para partes do corpo
const CYBERWARE_LOCATION_MAP = {
  "Cabeça": ["cabeca"],
  "Olhos": ["olho-direito", "olho-esquerdo"],
  "Braços": ["braco-direito", "braco-esquerdo"],
  "Mãos": ["mao-direita", "mao-esquerda"],
  "Pernas": ["perna-direita", "perna-esquerda"],
  "Tórax": ["torax"]
};

// Obter localização da cibernética a partir da parte do corpo selecionada
function getCyberwareLocationFromBodyPart(bodyPart) {
  for (const [location, parts] of Object.entries(CYBERWARE_LOCATION_MAP)) {
    if (parts.includes(bodyPart)) {
      return location;
    }
  }
  return null;
}

function getCyberwareByLocations() {
  const locations = [...new Set(CYBERWARE_DATABASE.map(c => c.location))];
  const result = {};
  locations.forEach(loc => {
    result[loc] = CYBERWARE_DATABASE.filter(c => c.location === loc);
  });
  return result;
}

function getCyberwareLocations() {
  return [...new Set(CYBERWARE_DATABASE.map(c => c.location))];
}

function getCyberwareByLocation(location) {
  return CYBERWARE_DATABASE.filter(c => c.location === location);
}

function getCyberware(id) {
  const cyberware = CYBERWARE_DATABASE.find(c => c.id === id);
  if (cyberware && !cyberware.ph) {
    // Calcular PH automaticamente se não existir
    cyberware.ph = parseHumanityCost(cyberware.humanityCost);
  }
  return cyberware;
}

function getCyberwareByName(name) {
  return CYBERWARE_DATABASE.find(c => c.name === name);
}

// Aplicar efeitos de cibernética a um personagem
function applyCyberwareEffects(character, cyberwareId, add = true) {
  const cyberware = getCyberware(cyberwareId);
  if (!cyberware || !cyberware.effects) return character;

  const effects = cyberware.effects;
  const multiplier = add ? 1 : -1;

  // Aplicar modificações de atributos (stats)
  if (effects.stats) {
    Object.entries(effects.stats).forEach(([statId, value]) => {
      const currentEl = document.getElementById(statId);
      if (currentEl) {
        const currentVal = parseInt(currentEl.value) || 0;
        const newVal = currentVal + (value * multiplier);
        currentEl.value = Math.max(0, Math.min(10, newVal));
      }
      if (character.stats) {
        character.stats[statId] = (character.stats[statId] || 0) + (value * multiplier);
      }
    });
  }

  // Aplicar modificações de habilidades (skills)
  if (effects.skills) {
    Object.entries(effects.skills).forEach(([skillId, value]) => {
      const currentEl = document.getElementById(skillId);
      if (currentEl) {
        const currentVal = parseInt(currentEl.value) || 0;
        const newVal = currentVal + (value * multiplier);
        currentEl.value = Math.max(0, Math.min(10, newVal));
      }
      if (character.skills) {
        character.skills[skillId] = (character.skills[skillId] || 0) + (value * multiplier);
      }
    });
  }

  // Aplicar modificações de armadura
  if (effects.armor) {
    const armorLocations = ["armor-head", "armor-torso", "armor-rarm", "armor-larm", "armor-rleg", "armor-lleg"];
    armorLocations.forEach(armorId => {
      const currentEl = document.getElementById(armorId);
      if (currentEl) {
        const currentVal = parseInt(currentEl.value) || 0;
        const newVal = currentVal + (effects.armor * multiplier);
        currentEl.value = Math.max(0, newVal);
      }
      if (character.armor) {
        character.armor[armorId] = (character.armor[armorId] || 0) + (effects.armor * multiplier);
      }
    });
  }

  // Aplicar HP adicional
  if (effects.hp) {
    const hpEl = document.getElementById('char-current-hp');
    if (hpEl) {
      const currentVal = parseInt(hpEl.value) || 0;
      const newVal = currentVal + (effects.hp * multiplier);
      hpEl.value = Math.max(0, newVal);
    }
  }

  // Dano - salvar como meta
  if (effects.damageDice) {
    character.cyberware_damage = character.cyberware_damage || {};
    if (add) {
      character.cyberware_damage[cyberwareId] = effects.damageDice;
    } else {
      delete character.cyberware_damage[cyberwareId];
    }
  }

  return character;
}

// Remover todos os efeitos de cibernética
function removeCyberwareEffects(character, cyberwareIds) {
  if (!Array.isArray(cyberwareIds)) {
    cyberwareIds = [cyberwareIds];
  }
  cyberwareIds.forEach(id => {
    applyCyberwareEffects(character, id, false);
  });
  return character;
}

// Função para calcular e atualizar o total de PH gasto em cibernéticas
function updateTotalHumanityCost(character) {
  if (!character || !character.cyberware_installed) return;
  
  // Calcular total de PH gasto
  let totalPH = 0;
  character.cyberware_installed.forEach(cyberwareId => {
    const cyberware = getCyberware(cyberwareId);
    if (cyberware) {
      const ph = cyberware.ph || parseHumanityCost(cyberware.humanityCost);
      totalPH += ph;
    }
  });
  
  // Atualizar elemento de total PH na UI
  const totalPHEl = document.getElementById('total-ph-val');
  if (totalPHEl) {
    totalPHEl.textContent = totalPH;
  }
  
  // Atualizar humanidade exibida
  const humEl = document.getElementById('char-him');
  const implantHumEl = document.getElementById('implant-humanity-val');
  if (humEl && implantHumEl) {
    const currentHum = parseInt(humEl.value) || 100;
    implantHumEl.textContent = currentHum;
  }
  
  // Mostrar/esconder painel de totais conforme necessário
  const implantTotalsDiv = document.getElementById('implant-totals');
  const implantListContainer = document.getElementById('implant-list-container');
  if (implantTotalsDiv && implantListContainer) {
    if (character.cyberware_installed.length > 0) {
      implantTotalsDiv.style.display = 'flex';
      implantListContainer.style.display = 'block';
    }
  }
  
  return totalPH;
}
