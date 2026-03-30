# Humanidade & Localização - Sistema de Validação Cibernético

## ✅ Recursos Implementados

### 1. **Cálculo Automático de Humanidade** 🧬
A função `parseHumanityCost()` calcula valores reais a partir de notação de dados:

```javascript
parseHumanityCost("1d6")  // → 4 (média de 1-6)
parseHumanityCost("2d6")  // → 7 (média de 1-12)
parseHumanityCost("1d10") // → 6 (média de 1-10)
parseHumanityCost("3d6")  // → 11 (média de 1-18)
```

**Onde está:**
- `cyberware-db.js` - Função `parseHumanityCost(costString)`
- Usa média: `ceil((minRoll + maxRoll) / 2)`

**Como funciona:**
1. Quando você instala uma cibernética com humanidade "2d6"
2. Sistema calcula automaticamente → 7 de custo
3. Subtrai 7 da sua humanidade total
4. Quando remove, devolve os 7 pontos

---

### 2. **Validação de Localização Corporal** 🏥
Você **SÓ PODE** instalar uma cibernética se estiver vendo essa parte do corpo.

**Mapa de Localização:**
```
Cabeça       → Cabeça
Olhos        → Olhos (direito + esquerdo)
Braços       → Braço Direito + Braço Esquerdo
Mãos         → Mão Direita + Mão Esquerda
Pernas       → Perna Direita + Perna Esquerda
Tórax        → Tórax
```

**Onde está:**
- `cyberware-db.js` - Constante `CYBERWARE_LOCATION_MAP`
- `cyberware-db.js` - Função `getCyberwareLocationFromBodyPart(bodyPart)`

**Como funciona:**
1. Clique em uma parte do corpo no esqueleto (→ fica com destaque verde)
2. A localização da cibernética deve corresponder
3. Se não corresponder, mostra erro com instruções
4. Desativa o botão "INSTALAR" se localização não corresponder

---

### 3. **Interface Visual Aprimorada** 🎮

#### Status de Seleção
- Texto indica qual parte do corpo está selecionada: `✓ Selecionado: Cabeça`
- Partes selecionadas ficam com destaque (verde semifónico)
- Visual feedback imediato

#### Tabela de Cibernéticas
- Mostra **valor calculado** em vez de "1d6" ou "2d6"
- Coluna: `Humanidade` mostra números precisos
- Botão X para remover + devolve humanidade

---

## 📋 Fluxo de Instalação Completo

### Passo 1: Selecionar Parte do Corpo
```
👉 Clique no esqueleto cibernético (ex: Cabeça)
   ↓
   Texto muda: "✓ Selecionado: Cabeça"
   Área fica verde - feedback visual
```

### Passo 2: Selecionar Cibernética
```
📍 Dropdown: Localização → "Cabeça"
   ↓
   Dropdown: Cibernética → (mostra só cabeça)
   ↓
   Clique: "+ INSTALAR"
```

### Passo 3: Validação Automática
```
⚙️ Sistema valida:
   ✓ Parte do corpo selecionada? 
   ✓ Localização correspondente?
   ✓ Humanidade suficiente?
   
   Se ✓ todos: Instala
   Se ✗ algum: Mostra erro com instruções
```

### Passo 4: Efeitos Automáticos
```
✨ Aplicado:
   - Humanidade reduzida (ex: -7 para "2d6")
   - Stats/Skills/Armor/HP atualizados
   - Entrada na tabela de implantes
   - Personagem salvo automaticamente
```

### Passo 5: Remoção
```
🗑️ Clique X:
   ↓
   Humanidade DEVOLVIDA
   Efeitos REVERTIDOS
   Entrada REMOVIDA
```

---

## 🔧 Exemplos Práticos

### Exemplo 1: Instalar Cyberoptics
```
1. Clique em "Olho Direito" no esqueleto
   → "✓ Selecionado: Olho Direito"

2. Selecione Localização: "Olhos"
   
3. Selecione: "Cyberoptics" (humanidade: 2d6)
   
4. Clique "+ INSTALAR"
   → Calcula: 2d6 = 7
   → Subtrai 7 da humanidade total
   → Mostra: "7" na tabela (não "2d6")

5. Para remover: Clique X
   → Devolve 7 pontos de humanidade
```

### Exemplo 2: Erro de Localização
```
1. Clique em "Cabeça"
   
2. Tenta selecionar cyberware de "Braços"
   
3. Clique "+ INSTALAR"
   
❌ ERRO: "Você selecionou: Braços
           Parte do corpo: Cabeça
           Para instalar em Cabeça, escolha Cabeça"
```

---

## 📁 Arquivos Modificados

### ✏️ script_v2.js
- **Line ~0:** Adicionada variável global `window.currentSelectedBodyPart`
- **Line ~108-225:** `initializeCyberwareSelector()` com validação de localização
- **Line ~248-280:** `removeCyberwareFromList()`com devolução de humanidade
- **Line ~285-325:** `initializeBodyPartTracking()` novo - rastreia seleção de corpo
- **Line ~1083-1100:** Melhorado carregamento de cibernéticas com valores calculados

### ✏️ index.html
- **Line ~510-515:** Adicionado elemento status `cyberware-body-part-status`
- **Line ~489-500:** Mantém seletor cascata de localização
- Scripts carregados na ordem correta

### ✏️ cyberware-db.js
- **Função NEW:** `parseHumanityCost(costString)` - Calcula "XdY" → número
- **Constante NEW:** `CYBERWARE_LOCATION_MAP` - Mapeia body parts → locations
- **Função NEW:** `getCyberwareLocationFromBodyPart(bodyPart)` - Valida correspondência

---

## 🎯 Comportamento do Sistema

| Ação | Como Funciona | Resultado |
|------|--------------|-----------|
| **Seleciona corpo** | Clica no esqueleto | Destaca parte + mostra status |
| **Abre dropdown** | Seleciona localização | Mostra só cibernéticas dessa localização |
| **Instala** | Clica "+ INSTALAR" | Valida → calcula → instala → salva |
| **Local incorreta** | Tenta instalar em local errado | Mostra erro bloqueante |
| **Calcula humanidade** | Sistema automaticamente | "2d6" → 7 (cartão mostra 7) |
| **Remove implante** | Clica X | Reverte efeitos + devolve humanidade |
| **Carrega personagem** | Abre personagem salvo | Mostra custos calculados (não dados) |

---

## 🐛 Tratamento de Erros

### Erro: Nenhuma parte do corpo selecionada
```
⚠️ "Selecione uma PARTE DO CORPO no esqueleto cibernético!"
```
**Solução:** Clique na parte desejada antes de instalar

### Erro: Localização não corresponde
```
❌ "ERRO DE LOCALIZAÇÃO! 
    Você selecionou: Braços
    Parte do corpo: Cabeça
    Para instalar em Cabeça, escolha Cabeça"
```
**Solução:** Mude a seleção de localização ou a parte do corpo

---

## ✨ Vantagens

✅ **Intuitivo** - Interface clara com feedback visual  
✅ **Automático** - Não precisa calcular dados manualmente  
✅ **Seguro** - Impossível instalar no local errado  
✅ **Realista** - Humanidade é gerenciada automaticamente  
✅ **Reversível** - Remover recupera todos os pontos  
✅ **Persistente** - Dados salvos e carregados corretamente  
✅ **Preciso** - Cálculos baseados em média estatística  

---

## 🧪 Para Testar

1. Abra o jogo
2. Crie/carregue um personagem
3. Vá para aba "IMPLANTES CIBERNÉTICOS"
4. **Teste 1:** Clique em uma parte do corpo → veja destaque
5. **Teste 2:** Selecione localização → veja lista filtrada
6. **Teste 3:** Instale → veja humanidade reduzida
7. **Teste 4:** Remove → veja humanidade restaurada
8. **Teste 5:** Tente instalar em localização errada → veja erro

---

## 🔗 Dependências

- `cyberware-db.js` deve carregar ANTES de `script_v2.js`
- `parseHumanityCost()` usada por `initializeCyberwareSelector()` e `removeCyberwareFromList()`
- `getCyberwareLocationFromBodyPart()` usada para validação
- `CYBERWARE_LOCATION_MAP` consultado para correspondência

---

**Sistema implementado com sucesso! 🚀**
