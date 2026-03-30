// Banco de Dados de Armas - Cyberpunk Red/2020
// Baseado em Cyberpunk Red - Lemontus Weapons Database

const WEAPONS_DATABASE = [
  // PISTOLAS LEVES
  {
    name: "Brahmins 7.62mm",
    type: "Pistola Leve",
    precision: 14,
    conceal: 4,
    avail: "Comum",
    damage: "1d6",
    ammo: 12,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Colt Government 2000",
    type: "Pistola Leve",
    precision: 16,
    conceal: 3,
    avail: "Comum",
    damage: "2d6",
    ammo: 14,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Federated Arms Enforcer",
    type: "Pistola Leve",
    precision: 12,
    conceal: 4,
    avail: "Comum",
    damage: "3d6",
    ammo: 12,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Kessler Pistol",
    type: "Pistola Leve",
    precision: 14,
    conceal: 3,
    avail: "Rara",
    damage: "2d6",
    ammo: 10,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Mannlicher 2000",
    type: "Pistola Leve",
    precision: 15,
    conceal: 3,
    avail: "Comum",
    damage: "1d6",
    ammo: 8,
    rof: "Semi",
    reliability: "Muito Confiável"
  },
  {
    name: "Sternmeyer 8mm",
    type: "Pistola Leve",
    precision: 18,
    conceal: 2,
    avail: "Rara",
    damage: "2d6",
    ammo: 12,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Viper M5",
    type: "Pistola Leve",
    precision: 15,
    conceal: 4,
    avail: "Comum",
    damage: "1d6",
    ammo: 12,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Ares Predator",
    type: "Pistola Leve",
    precision: 16,
    conceal: 3,
    avail: "Rara",
    damage: "2d6",
    ammo: 13,
    rof: "Semi",
    reliability: "Confiável"
  },

  // PISTOLAS MÉDIAS
  {
    name: "Borowa Rb-311",
    type: "Pistola Média",
    precision: 12,
    conceal: 2,
    avail: "Comum",
    damage: "3d6",
    ammo: 14,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Colt Python",
    type: "Pistola Média",
    precision: 16,
    conceal: 2,
    avail: "Rara",
    damage: "3d6+2",
    ammo: 6,
    rof: "Semi",
    reliability: "Muito Confiável"
  },
  {
    name: "Federated Arms Ranger Magnum",
    type: "Pistola Média",
    precision: 14,
    conceal: 2,
    avail: "Comum",
    damage: "4d6",
    ammo: 6,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Remington Roomsweeper",
    type: "Pistola Média",
    precision: 12,
    conceal: 1,
    avail: "Comum",
    damage: "5d6",
    ammo: 4,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Yantze Arms Shock 9mm",
    type: "Pistola Média",
    precision: 13,
    conceal: 3,
    avail: "Rara",
    damage: "Choque",
    ammo: 15,
    rof: "Semi",
    reliability: "Pouco Confiável"
  },

  // SUBMETRALHADORAS
  {
    name: "Arasaka Minami 10",
    type: "Submetralhadora",
    precision: 11,
    conceal: 2,
    avail: "Rara",
    damage: "1d6+1",
    ammo: 35,
    rof: "20",
    reliability: "Confiável"
  },
  {
    name: "Colt Cobra TZ-120",
    type: "Submetralhadora",
    precision: 12,
    conceal: 2,
    avail: "Comum",
    damage: "1d6",
    ammo: 25,
    rof: "15",
    reliability: "Confiável"
  },
  {
    name: "Deckard Arms Popup",
    type: "Submetralhadora",
    precision: 10,
    conceal: 3,
    avail: "Rara",
    damage: "1d6",
    ammo: 20,
    rof: "18",
    reliability: "Pouco Confiável"
  },
  {
    name: "Evolver Submachine Gun",
    type: "Submetralhadora",
    precision: 11,
    conceal: 2,
    avail: "Rara",
    damage: "1d6+2",
    ammo: 30,
    rof: "18",
    reliability: "Pouco Confiável"
  },
  {
    name: "Howa M989",
    type: "Submetralhadora",
    precision: 11,
    conceal: 2,
    avail: "Comum",
    damage: "1d6",
    ammo: 32,
    rof: "20",
    reliability: "Confiável"
  },
  {
    name: "Military Arms M4A2",
    type: "Submetralhadora",
    precision: 11,
    conceal: 2,
    avail: "Muito Rara",
    damage: "1d6+1",
    ammo: 32,
    rof: "15",
    reliability: "Confiável"
  },
  {
    name: "Steyr EMP-4",
    type: "Submetralhadora",
    precision: 12,
    conceal: 2,
    avail: "Rara",
    damage: "1d6",
    ammo: 34,
    rof: "18",
    reliability: "Muito Confiável"
  },
  {
    name: "Uzi Police Special",
    type: "Submetralhadora",
    precision: 11,
    conceal: 2,
    avail: "Comum",
    damage: "1d6",
    ammo: 25,
    rof: "20",
    reliability: "Muito Confiável"
  },

  // ARMAS DE POLÍGONO CURTO (SHORT RANGE)
  {
    name: "Arasaka Precision Rifle",
    type: "Rifle Curto",
    precision: 15,
    conceal: 0,
    avail: "Rara",
    damage: "3d6",
    ammo: 20,
    rof: "3",
    reliability: "Muito Confiável"
  },
  {
    name: "Combat Knife",
    type: "Arma Branca",
    precision: "REF",
    conceal: 5,
    avail: "Comum",
    damage: "1d6",
    ammo: "N/A",
    rof: "Melee",
    reliability: "Muito Confiável"
  },
  {
    name: "EMP Grenade Launcher",
    type: "Lançador",
    precision: 13,
    conceal: 0,
    avail: "Muito Rara",
    damage: "EMP",
    ammo: 1,
    rof: "1",
    reliability: "Confiável"
  },
  {
    name: "Frag Grenade",
    type: "Granada",
    precision: 12,
    conceal: 4,
    avail: "Rara",
    damage: "5d6",
    ammo: "1 Use",
    rof: "Throw",
    reliability: "Confiável"
  },

  // RIFLES
  {
    name: "Armalite 70",
    type: "Rifle",
    precision: 16,
    conceal: -1,
    avail: "Rara",
    damage: "4d6",
    ammo: 30,
    rof: "3",
    reliability: "Confiável"
  },
  {
    name: "Heckler & Koch G6",
    type: "Rifle",
    precision: 17,
    conceal: -1,
    avail: "Muito Rara",
    damage: "4d6",
    ammo: 30,
    rof: "3",
    reliability: "Muito Confiável"
  },
  {
    name: "Military Arms M77",
    type: "Rifle",
    precision: 15,
    conceal: -1,
    avail: "Rara",
    damage: "3d6+4",
    ammo: 20,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Remington RAM Rifle",
    type: "Rifle",
    precision: 15,
    conceal: -1,
    avail: "Comum",
    damage: "3d6",
    ammo: 20,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Sternmeyer Model 2000",
    type: "Rifle",
    precision: 17,
    conceal: -1,
    avail: "Rara",
    damage: "3d6+3",
    ammo: 20,
    rof: "Semi",
    reliability: "Muito Confiável"
  },
  {
    name: "Zakharov Sporting Rifle",
    type: "Rifle",
    precision: 16,
    conceal: -1,
    avail: "Comum",
    damage: "3d6+2",
    ammo: 24,
    rof: "Semi",
    reliability: "Confiável"
  },

  // ESPINGARDAS
  {
    name: "CBAS Combat Shotgun",
    type: "Espingarda",
    precision: 12,
    conceal: -1,
    avail: "Rara",
    damage: "5d6",
    ammo: 7,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Franchi SPAS 12",
    type: "Espingarda",
    precision: 13,
    conceal: -1,
    avail: "Rara",
    damage: "6d6",
    ammo: 8,
    rof: "3",
    reliability: "Muy Confiável"
  },
  {
    name: "Remington Combat Shotgun",
    type: "Espingarda",
    precision: 12,
    conceal: -1,
    avail: "Comum",
    damage: "5d6",
    ammo: 6,
    rof: "Semi",
    reliability: "Confiável"
  },

  // ARMAS PESADAS
  {
    name: "Arasaka Light Machine Gun",
    type: "Arma Pesada",
    precision: 13,
    conceal: -3,
    avail: "Muito Rara",
    damage: "4d6",
    ammo: 100,
    rof: "30",
    reliability: "Confiável"
  },
  {
    name: "Military Arms Minigun",
    type: "Arma Pesada",
    precision: 12,
    conceal: -3,
    avail: "Muito Rara",
    damage: "5d6",
    ammo: 200,
    rof: "40",
    reliability: "Confiável"
  },
  {
    name: "Rhombus Combat Rifle",
    type: "Arma Pesada",
    precision: 14,
    conceal: -2,
    avail: "Rara",
    damage: "4d6",
    ammo: 50,
    rof: "20",
    reliability: "Confiável"
  },

  // ARMAS ESPECIAIS
  {
    name: "Cybersniper One",
    type: "Rifle de Precisão",
    precision: 19,
    conceal: -2,
    avail: "Muito Rara",
    damage: "5d6",
    ammo: 3,
    rof: "Semi",
    reliability: "Muito Confiável"
  },
  {
    name: "Elektra Stun Baton",
    type: "Arma Elétrica",
    precision: "REF",
    conceal: 3,
    avail: "Rara",
    damage: "Choque",
    ammo: 5,
    rof: "Melee",
    reliability: "Confiável"
  },
  {
    name: "Monokatana Monomolecular Blade",
    type: "Arma Branca",
    precision: "REF",
    conceal: 4,
    avail: "Muito Rara",
    damage: "2d6+2",
    ammo: "N/A",
    rof: "Melee",
    reliability: "Muito Confiável"
  },
  {
    name: "Smart Arasaka Pistol",
    type: "Pistola Inteligente",
    precision: 18,
    conceal: 2,
    avail: "Muito Rara",
    damage: "2d6",
    ammo: 20,
    rof: "Semi",
    reliability: "Confiável"
  },
  {
    name: "Smart Gun Interface Set",
    type: "Sistema Inteligente",
    precision: "+3 CORPO",
    conceal: 0,
    avail: "Muito Rara",
    damage: "Varia",
    ammo: "Variável",
    rof: "Variável",
    reliability: "Confiável"
  }
];

// Função para buscar armas por tipo
function getWeaponsByType(type) {
  return WEAPONS_DATABASE.filter(w => w.type === type);
}

// Função para get tipos únicos
function getWeaponTypes() {
  return [...new Set(WEAPONS_DATABASE.map(w => w.type))];
}

// Função para buscar uma arma específica pelo nome
function getWeapon(name) {
  return WEAPONS_DATABASE.find(w => w.name === name);
}

// Função para buscar armas por disponibilidade
function getWeaponsByAvailability(avail) {
  return WEAPONS_DATABASE.filter(w => w.avail === avail);
}
