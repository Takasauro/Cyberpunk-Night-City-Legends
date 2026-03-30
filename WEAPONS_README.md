# Sistema Automatizado de Armas - Cyberpunk 2020 Character Sheet

## Descrição

O sistema automatizado de armas permite preenchimento rápido e preciso de todas as armas disponíveis no banco de dados de Cyberpunk Red/2020.

## Como Usar

### 1. Adicionar Arma Automaticamente

Na seção **ARMAS** da aba **EQUIPAMENTO & VIDA**:

1. **Selecione o TIPO DE ARMA** (ex: Pistola Leve, Submetralhadora, Rifle)
2. **Selecione a ARMA ESPECÍFICA** a partir do tipo escolhido
3. Clique em **+ ADICIONAR SELEÇÃO**

Todos os campos serão preenchidos automaticamente:
- ✅ Nome
- ✅ Tipo
- ✅ Precisão (Prec.)
- ✅ Ocultação (Ocult.)
- ✅ Disponibilidade (Disp.)
- ✅ Dano
- ✅ Número de Tiros
- ✅ Cadência de Tiro (CdT)
- ✅ Confiabilidade (Confi.)

### 2. Adicionar Arma Manualmente

Se preferir preenchimento manual, clique em **+ MANUAL** e preencha os campos como antes.

## Banco de Dados de Armas

O arquivo `weapons-db.js` contém uma lista abrangente com as seguintes categorias:

### Pistolas Leves
- Brahmins 7.62mm
- Colt Government 2000
- Federated Arms Enforcer
- Kessler Pistol
- Mannlicher 2000
- Sternmeyer 8mm
- Viper M5
- Ares Predator

### Pistolas Médias
- Borowa Rb-311
- Colt Python
- Federated Arms Ranger Magnum
- Remington Roomsweeper
- Yantze Arms Shock 9mm

### Submetralhadoras
- Arasaka Minami 10
- Colt Cobra TZ-120
- Deckard Arms Popup
- Evolver Submachine Gun
- Howa M989
- Military Arms M4A2
- Steyr EMP-4
- Uzi Police Special

### Rifles Curtos
- Arasaka Precision Rifle
- Combat Knife
- EMP Grenade Launcher
- Frag Grenade

### Rifles
- Armalite 70
- Heckler & Koch G6
- Military Arms M77
- Remington RAM Rifle
- Sternmeyer Model 2000
- Zakharov Sporting Rifle

### Espingardas
- CBAS Combat Shotgun
- Franchi SPAS 12
- Remington Combat Shotgun

### Armas Pesadas
- Arasaka Light Machine Gun
- Military Arms Minigun
- Rhombus Combat Rifle

### Armas Especiais
- Cybersniper One
- Elektra Stun Baton
- Monokatana Monomolecular Blade
- Smart Arasaka Pistol
- Smart Gun Interface Set

## Funcionalidades do Sistema

### ✨ Características Principais
- ✅ Seleção em cascata (Tipo → Arma)
- ✅ Preenchimento automático de todos os campos
- ✅ Validação automática de dados
- ✅ Suporte a upload de imagens para cada arma
- ✅ Salvamento automático no localStorage
- ✅ Compatibilidade com sistema de excluir armas

### 🎮 Interatividade
- Dropdowns desabilitados até seleção anterior
- Botão de adicionar desabilitado até selecionar arma
- Limpeza automática dos seletores após adicionar
- Mensagens de ajuda ("Escolha um tipo primeiro", etc)

## Estrutura do Banco de Dados

Cada arma contém os seguintes campos:

```javascript
{
  name: "Nome da Arma",           // Nome da arma
  type: "Categoria",               // Tipo/Categoria (Pistola Leve, Rifle, etc)
  precision: 15,                   // Precisão (valor numérico ou REF para armas brancas)
  conceal: 3,                      // Ocultação (quanto menor, mais fácil ocultar)
  avail: "Rara",                   // Disponibilidade (Comum, Rara, Muito Rara)
  damage: "2d6",                   // Dano em dados
  ammo: 12,                        // Capacidade de munição
  rof: "Semi",                     // Taxa de cadência (Semi, número ou Melee)
  reliability: "Confiável"         // Confiabilidade (Muito Confiável, Confiável, Pouco Confiável)
}
```

## Estendendo o Banco de Dados

Para adicionar novas armas, edite `weapons-db.js`:

1. Abra o arquivo `weapons-db.js`
2. Adicione um novo objeto na array `WEAPONS_DATABASE`:

```javascript
{
  name: "Nova Arma",
  type: "Tipo Existente (ou novo)",
  precision: 15,
  conceal: 3,
  avail: "Comum",
  damage: "3d6",
  ammo: 20,
  rof: "3",
  reliability: "Confiável"
}
```

3. Salve o arquivo
4. A nova arma aparecerá automaticamente nos dropdowns

## Compatibilidade

- ✅ Compatível com sistema de imagens (upload de fotos)
- ✅ Compatível com exclusão de armas
- ✅ Compatível com salvamento automático
- ✅ Compatível com carregamento de personagens salvos
- ✅ Funciona em navegadores modernos (Chrome, Firefox, Edge, Safari)

## Notas Importantes

1. Os dados são salvos automaticamente no localStorage
2. O seletor se reinicializa quando você carrega um personagem
3. Pode-se misturar armas adicionadas automaticamente com as adicionadas manualmente
4. O botão "+ MANUAL" continua disponível para adições livres/customizadas

## Versão

- **Versão**: 1.0
- **Data**: 2026-03-26
- **Baseado em**: Cyberpunk Red - Lemontus Weapons Database
