// -----------------------------------------------------------------------------
// DADOS INICIAIS (base enviada por você)
// -----------------------------------------------------------------------------
const times = [
  { nome: "Palmeiras", pts: 62, j: 29, v: 19, e: 5, d: 5, gp: 53, gc: 26 },
  { nome: "Flamengo", pts: 61, j: 29, v: 18, e: 7, d: 4, gp: 56, gc: 16 },
  { nome: "Cruzeiro", pts: 57, j: 30, v: 16, e: 9, d: 5, gp: 42, gc: 21 },
  { nome: "Mirassol", pts: 55, j: 30, v: 15, e: 10, d: 5, gp: 52, gc: 31 },
  { nome: "Bahia", pts: 49, j: 30, v: 14, e: 7, d: 9, gp: 40, gc: 34 },
  { nome: "Botafogo", pts: 47, j: 30, v: 13, e: 8, d: 9, gp: 41, gc: 28 },
  { nome: "Fluminense", pts: 44, j: 29, v: 13, e: 5, d: 11, gp: 36, gc: 35 },
  { nome: "Vasco da Gama", pts: 42, j: 30, v: 12, e: 6, d: 12, gp: 49, gc: 41 },
  { nome: "São Paulo", pts: 41, j: 30, v: 11, e: 8, d: 11, gp: 33, gc: 33 },
  { nome: "Corinthians", pts: 39, j: 30, v: 10, e: 9, d: 11, gp: 32, gc: 35 },
  { nome: "Grêmio", pts: 39, j: 30, v: 10, e: 9, d: 11, gp: 33, gc: 38 },
  { nome: "Atlético-MG", pts: 36, j: 29, v: 9, e: 9, d: 11, gp: 27, gc: 32 },
  { nome: "RB Bragantino", pts: 36, j: 30, v: 10, e: 6, d: 14, gp: 34, gc: 47 },
  { nome: "Ceará", pts: 35, j: 29, v: 9, e: 8, d: 12, gp: 27, gc: 28 },
  { nome: "Internacional", pts: 35, j: 30, v: 9, e: 8, d: 13, gp: 35, gc: 43 },
  { nome: "Santos", pts: 32, j: 29, v: 8, e: 8, d: 13, gp: 30, gc: 42 },
  { nome: "Vitória", pts: 31, j: 30, v: 7, e: 10, d: 13, gp: 27, gc: 44 },
  { nome: "Fortaleza", pts: 27, j: 29, v: 7, e: 6, d: 16, gp: 27, gc: 44 },
  { nome: "Juventude", pts: 26, j: 30, v: 7, e: 5, d: 18, gp: 24, gc: 56 },
  { nome: "Sport", pts: 17, j: 29, v: 2, e: 11, d: 16, gp: 22, gc: 46 }
];

// Calcula sg e aproveitamento iniciais
times.forEach(t => {
  t.sg = t.gp - t.gc;
  const pontosMax = t.j * 3;
  t.aproveitamento = pontosMax ? ((t.pts / pontosMax) * 100).toFixed(1) : "0.0";
});

// formaRecente (opcional, usado se desejar)
const formaRecente = {
  "Palmeiras": 20, "Flamengo": 18, "Cruzeiro": 19, "Mirassol": 22, "Bahia": 13,
  "Botafogo": 16, "Fluminense": 17, "Vasco da Gama": 20, "São Paulo": 12, "Corinthians": 17,
  "Grêmio": 15, "RB Bragantino": 9, "Atlético-MG": 9, "Ceará": 10, "Internacional": 11,
  "Santos": 11, "Vitória": 12, "Fortaleza": 12, "Juventude": 8, "Sport": 7
};

// Últimas partidas detalhadas (preenchíveis via UI). Estrutura: { "Time": [ {posse,...}, ... ] }
const ultimasPartidas = {};

// Mantém uma cópia da base inicial para poder resetar
const baseTimes = JSON.parse(JSON.stringify(times));

// -----------------------------------------------------------------------------
// FUNÇÕES DE EXIBIÇÃO TABELA BASE
// -----------------------------------------------------------------------------
function renderizarTabela() {
  const corpo = document.getElementById("tabela-body");
  corpo.innerHTML = '';
  // Ordena pela posição atual (pts, sg, gp)
  const copia = [...times].sort((a,b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.sg !== a.sg) return b.sg - a.sg;
    return b.gp - a.gp;
  });
  copia.forEach((t, i) => {
    const linha = document.createElement('tr');
    linha.innerHTML = `
      <td>${i+1}</td>
      <td>${t.nome}</td>
      <td>${t.pts}</td>
      <td>${t.j}</td>
      <td>${t.v}</td>
      <td>${t.e}</td>
      <td>${t.d}</td>
      <td>${t.gp}</td>
      <td>${t.gc}</td>
      <td>${t.sg}</td>
      <td>${t.aproveitamento}%</td>
    `;
    corpo.appendChild(linha);
  });
}

// -----------------------------------------------------------------------------
// CÁLCULO DE FORÇA (usa últimas partidas quando existirem)
// -----------------------------------------------------------------------------
function calcularForca(timeNome) {
  const partidas = ultimasPartidas[timeNome];
  // fallback: se não houver partidas detalhadas, combine aproveitamento e forma
  if (!partidas || partidas.length === 0) {
    const t = times.find(x => x.nome === timeNome);
    const aprove = parseFloat(t?.aproveitamento) || 50;
    const forma = formaRecente[timeNome] ? (formaRecente[timeNome]/30*100) : aprove;
    // normaliza e combina
    return Math.min( Math.max( (aprove*0.6 + forma*0.4), 0), 100 );
  }

  // calcula média ponderada das estatísticas por partida
  let soma = 0;
  partidas.forEach(p => {
    // pesos (ajustáveis)
    const pesoPosse = 0.15;
    const pesoChutesAoGol = 0.20;
    const pesoChutes = 0.10;
    const pesoPasses = 0.05;
    const pesoPrecisao = 0.05;
    const pesoEscanteios = 0.10;
    const penalFaltas = -0.05;
    const penalAmarelos = -0.03;
    const penalVermelhos = -0.05;
    const penalImp = -0.02;

    // normalizações simples (cada métrica convertida para escala 0-100)
    const posse = Number(p.posse) || 50; // já em %
    const chutesAoGolNorm = Math.min( (Number(p.chutesAoGol)||0) * 10, 100); // se 10 -> 100
    const chutesNorm = Math.min( (Number(p.chutes)||0) * 5, 100); // se 20 -> 100
    const passesNorm = Math.min( (Number(p.passes)||0) / 5, 100); // se 500 -> 100 => /5
    const precisao = Number(p.precisaoPasses) || 70; // em %
    const escanteiosNorm = Math.min((Number(p.escanteios)||0)*10, 100); // 10->100
    const faltasNorm = Math.min((Number(p.faltas)||0)*10, 100); // mais faltas -> maior penalização
    const amarelos = Number(p.amarelos)||0;
    const vermelhos = Number(p.vermelhos)||0;
    const imped = Number(p.impedimentos)||0;

    let valor = 0;
    valor += posse * pesoPosse;
    valor += chutesAoGolNorm * pesoChutesAoGol;
    valor += chutesNorm * pesoChutes;
    valor += passesNorm * pesoPasses;
    valor += precisao * pesoPrecisao;
    valor += escanteiosNorm * pesoEscanteios;
    valor += (100 - faltasNorm) * Math.abs(penalFaltas); // menos faltas = melhor
    valor += (100 - Math.min(amarelos*20,100)) * Math.abs(penalAmarelos);
    valor += (100 - Math.min(vermelhos*50,100)) * Math.abs(penalVermelhos);
    valor += (100 - Math.min(imped*20,100)) * Math.abs(penalImp);

    soma += valor;
  });

  const media = soma / partidas.length;
  // garante intervalo 0..100
  return Math.min(Math.max(media, 0), 100);
}

// -----------------------------------------------------------------------------
// SIMULAÇÃO DE PARTIDAS RESTANTES
// -----------------------------------------------------------------------------

// Número total de rodadas em turno e return: 38 jogos por time
const TOTAL_PARTIDAS_POR_TIME = 38;

// Função para criar lista de confrontos restantes (pareamento aproximado)
// Observação: não sabemos quais partidas já foram jogadas entre pares — então fazemos um pareamento
// heurístico que respeita o número de jogos restantes por time e evita repetir pares mais de 2x.
// O objetivo é gerar uma lista válida com cada time jogando (38 - j) partidas adicionais.
function gerarConfrontosRestantes(timesEstado) {
  // timesEstado: array de objetos com nome e j atual
  const n = timesEstado.length;
  const rem = {}; // remaining games per team
  const index = {}; // map name -> idx
  timesEstado.forEach((t,i) => { index[t.nome]=i; rem[t.nome] = TOTAL_PARTIDAS_POR_TIME - t.j; });

  // pairCounts para limitar até 2 confrontos por dupla (0..2)
  const pairCounts = {};
  timesEstado.forEach(a => {
    pairCounts[a.nome] = {};
    timesEstado.forEach(b => { pairCounts[a.nome][b.nome] = 0; });
  });

  const confrontos = [];

  // greedy loop enquanto existirem jogos a marcar
  function anyRemaining() {
    return Object.values(rem).some(x => x > 0);
  }

  // helper: pick team with max remaining
  function pickTeam() {
    return Object.keys(rem).filter(k=>rem[k]>0).sort((a,b)=> rem[b]-rem[a])[0];
  }

  while (anyRemaining()) {
    const a = pickTeam();
    if (!a) break;
    // procura melhor adversário b
    const candidatos = Object.keys(rem).filter(b => b !== a && rem[b] > 0)
      .sort((x,y) => (rem[y] - rem[x])); // prefere com mais jogos restantes

    let escolhidos = null;
    for (const b of candidatos) {
      if (pairCounts[a][b] < 2) { escolhidos = b; break; }
    }
    // se não achar nenhum candidato respeitando <=2, relaxa e pega qualquer com rem>0
    if (!escolhidos) {
      escolhidos = candidatos[0];
    }
    // se ainda não achar (caso extremo) interrompe
    if (!escolhidos) {
      // tenta procurar qualquer time com rem>0 (inclusive já com 2 confrontos)
      const anyB = Object.keys(rem).find(k=>k !== a && rem[k]>0);
      if (!anyB) break;
      escolhidos = anyB;
    }

    const b = escolhidos;
    // decide casa: alterna com base em pairCounts parity to spread home/away
    let mandante = a, visitante = b;
    if (pairCounts[a][b] % 2 === 1) {
      mandante = b; visitante = a;
    }
    // adicionar confronto
    confrontos.push({ mandante, visitante });
    rem[a]--; rem[b]--;
    pairCounts[a][b]++; pairCounts[b][a]++;
    // safety: evita loop infinito — se soma rem negativa, corrige
    if (rem[a] < 0) rem[a] = 0;
    if (rem[b] < 0) rem[b] = 0;
  }

  return confrontos;
}

// Função que simula um jogo entre mandante e visitante dada a força (0..100)
// Retorna {golosCasa, golosFora, resultado}
function simularJogo(mandanteNome, visitanteNome) {
  const fCasa = calcularForca(mandanteNome);
  const fFora = calcularForca(visitanteNome);
  // aplica fator casa
  const fCasaAdj = fCasa + 8; // boost casa (ajustável)
  const fForaAdj = fFora;

  // Expectativa de gols baseada na diferença de força
  // transforma forças em valores próximos de gols esperados (método simples)
  let expCasa = 1.0 + (fCasaAdj - fForaAdj) / 40; // se fCasaAdj muito maior, exp aumenta
  let expFora = 1.0 + (fForaAdj - fCasaAdj) / 50;

  if (expCasa < 0.2) expCasa = 0.2;
  if (expFora < 0.2) expFora = 0.2;

  // adiciona ruído aleatório pequeno para variar (mas determinístico o suficiente)
  const rand = Math.random();
  const golsCasa = Math.max(0, Math.round(expCasa + (rand - 0.4) * 1.6));
  const golsFora = Math.max(0, Math.round(expFora + (Math.random() - 0.4) * 1.6));

  let resultado = "E";
  if (golsCasa > golsFora) resultado = "V";
  else if (golsCasa < golsFora) resultado = "D";

  return { golsCasa, golsFora, resultado };
}

// Aplica uma lista de confrontos a uma cópia da tabela atual (retorna tabela simulada)
function aplicarSimulacao(confrontos) {
  // clona times para nova tabela
  const tabela = times.map(t => ({ ...JSON.parse(JSON.stringify(t)) }));

  function achar(name) { return tabela.find(x => x.nome === name); }

  confrontos.forEach(c => {
    const casa = achar(c.mandante);
    const fora = achar(c.visitante);
    if (!casa || !fora) return;

    const res = simularJogo(c.mandante, c.visitante);
    const gc = res.golsFora, gp = res.golsCasa;

    // atualiza jogos
    casa.j += 1; fora.j += 1;
    casa.gp += gp; casa.gc += gc; casa.sg = casa.gp - casa.gc;
    fora.gp += gc; fora.gc += gp; fora.sg = fora.gp - fora.gc;

    if (res.resultado === "V") {
      casa.v += 1; fora.d += 1;
      casa.pts += 3;
    } else if (res.resultado === "D") {
      fora.v += 1; casa.d += 1;
      fora.pts += 3;
    } else {
      casa.e += 1; fora.e += 1;
      casa.pts += 1; fora.pts += 1;
    }
    // aproveitamento recalculado depois
  });

  // recalcula aproveitamento
  tabela.forEach(t => {
    const pontosMax = t.j * 3;
    t.aproveitamento = pontosMax ? ((t.pts / pontosMax) * 100).toFixed(1) : "0.0";
  });

  return tabela;
}

// -----------------------------------------------------------------------------
// FUNÇÕES UI: inputs para últimas 10 partidas e salvar
// -----------------------------------------------------------------------------
const selectTime = document.getElementById("timeSelecionado");
const partidasInputsDiv = document.getElementById("partidasInputs");
const numPartidas = 10;

// popula select com times
times.forEach(t => {
  const option = document.createElement("option");
  option.value = t.nome;
  option.textContent = t.nome;
  selectTime.appendChild(option);
});

function criarInputsPartidas() {
  partidasInputsDiv.innerHTML = '';
  for (let i=0;i<numPartidas;i++){
    const div = document.createElement('div');
    div.className = "partida-input";
    div.innerHTML = `
      <h4>Partida ${i+1}</h4>
      <label>Posse (%): <input type="number" class="posse" min="0" max="100"></label>
      <label>Chutes: <input type="number" class="chutes" min="0"></label>
      <label>Chutes ao Gol: <input type="number" class="chutesAoGol" min="0"></label>
      <label>Passes: <input type="number" class="passes" min="0"></label>
      <label>Precisão de Passes (%): <input type="number" class="precisaoPasses" min="0" max="100"></label>
      <label>Faltas: <input type="number" class="faltas" min="0"></label>
      <label>Amarelos: <input type="number" class="amarelos" min="0"></label>
      <label>Vermelhos: <input type="number" class="vermelhos" min="0"></label>
      <label>Impedimentos: <input type="number" class="impedimentos" min="0"></label>
      <label>Escanteios: <input type="number" class="escanteios" min="0"></label>
    `;
    partidasInputsDiv.appendChild(div);
  }
}

// ao alterar time, cria inputs e preenche se já existirem dados
selectTime.addEventListener('change', () => {
  criarInputsPartidas();
  const time = selectTime.value;
  if (time && ultimasPartidas[time]) {
    const inputs = partidasInputsDiv.querySelectorAll('.partida-input');
    ultimasPartidas[time].forEach((p, idx) => {
      if (idx >= inputs.length) return;
      inputs[idx].querySelector('.posse').value = p.posse ?? '';
      inputs[idx].querySelector('.chutes').value = p.chutes ?? '';
      inputs[idx].querySelector('.chutesAoGol').value = p.chutesAoGol ?? '';
      inputs[idx].querySelector('.passes').value = p.passes ?? '';
      inputs[idx].querySelector('.precisaoPasses').value = p.precisaoPasses ?? '';
      inputs[idx].querySelector('.faltas').value = p.faltas ?? '';
      inputs[idx].querySelector('.amarelos').value = p.amarelos ?? '';
      inputs[idx].querySelector('.vermelhos').value = p.vermelhos ?? '';
      inputs[idx].querySelector('.impedimentos').value = p.impedimentos ?? '';
      inputs[idx].querySelector('.escanteios').value = p.escanteios ?? '';
    });
  }
});

// salvar partidas no objeto ultimasPartidas
document.getElementById('salvarPartidas').addEventListener('click', () => {
  const time = selectTime.value;
  if (!time) return alert('Selecione um time!');
  const inputs = partidasInputsDiv.querySelectorAll('.partida-input');
  ultimasPartidas[time] = [];
  inputs.forEach(div => {
    const obj = {
      posse: Number(div.querySelector('.posse').value) || 50,
      chutes: Number(div.querySelector('.chutes').value) || 0,
      chutesAoGol: Number(div.querySelector('.chutesAoGol').value) || 0,
      passes: Number(div.querySelector('.passes').value) || 0,
      precisaoPasses: Number(div.querySelector('.precisaoPasses').value) || 70,
      faltas: Number(div.querySelector('.faltas').value) || 0,
      amarelos: Number(div.querySelector('.amarelos').value) || 0,
      vermelhos: Number(div.querySelector('.vermelhos').value) || 0,
      impedimentos: Number(div.querySelector('.impedimentos').value) || 0,
      escanteios: Number(div.querySelector('.escanteios').value) || 0
    };
    ultimasPartidas[time].push(obj);
  });
  alert('Últimas partidas salvas para ' + time + '. (Dados temporários — recarregar página perde-os)');
  // atualiza análises com novas forças
  exibirAnalises();
});

// -----------------------------------------------------------------------------
// FUNÇÃO PRINCIPAL: Simular campeonato com base nas forças atuais
// -----------------------------------------------------------------------------
function simularCampeonato() {
  // 1) gerar confrontos restantes heurísticos
  const confrontos = gerarConfrontosRestantes(times);
  // 2) aplicar simulacao
  const tabelaSimulada = aplicarSimulacao(confrontos);
  // 3) ordenar e exibir resultado
  const ordenada = tabelaSimulada.sort((a,b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.sg !== a.sg) return b.sg - a.sg;
    return b.gp - a.gp;
  });

  // exibe campeao e resumo
  const resultadoDiv = document.getElementById('resultadoSimulacao');
  const campeao = ordenada[0].nome;
  const g4 = ordenada.slice(0,4).map(t => t.nome).join(', ');
  const z4 = ordenada.slice(-4).map(t => t.nome).join(', ');
  resultadoDiv.innerHTML = `
    <div class="zone-winner"><strong>Campeão previsto:</strong> ${campeao}</div>
    <div><strong>Classificação G4 prevista:</strong> ${g4}</div>
    <div><strong>Z4 previstas:</strong> ${z4}</div>
  `;

  // exibe tabela final completa
  const corpoFinal = document.getElementById('tabela-final-body');
  corpoFinal.innerHTML = '';
  ordenada.forEach((t,i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i+1}</td>
      <td>${t.nome}</td>
      <td>${t.pts}</td>
      <td>${t.j}</td>
      <td>${t.v}</td>
      <td>${t.e}</td>
      <td>${t.d}</td>
      <td>${t.gp}</td>
      <td>${t.gc}</td>
      <td>${t.sg}</td>
      <td>${t.aproveitamento}%</td>
    `;
    corpoFinal.appendChild(tr);
  });
}

// reset para base inicial
function resetSimulacao() {
  // restaura times
  for (let i=0;i<times.length;i++){
    const base = baseTimes.find(b=>b.nome === times[i].nome);
    if (base) {
      times[i].pts = base.pts; times[i].j = base.j; times[i].v = base.v; times[i].e = base.e;
      times[i].d = base.d; times[i].gp = base.gp; times[i].gc = base.gc; times[i].sg = base.sg;
      times[i].aproveitamento = base.aproveitamento;
    }
  }
  document.getElementById('resultadoSimulacao').innerHTML = '';
  document.getElementById('tabela-final-body').innerHTML = '';
  renderizarTabela();
  exibirAnalises();
}

// -----------------------------------------------------------------------------
// EXIBIÇÕES RÁPIDAS (forças e previsões curtas)
// -----------------------------------------------------------------------------
function exibirAnalises() {
  const analisesDiv = document.getElementById('analises');
  let html = '<h3>Forças dos times (baseadas nas últimas partidas, se existir)</h3>';
  html += '<div style="display:flex;flex-wrap:wrap;gap:8px;">';
  times.forEach(t => {
    const f = calcularForca(t.nome).toFixed(1);
    html += `<div style="padding:6px 8px;border:1px solid #ddd;border-radius:6px;background:#fff;">${t.nome}: <strong>${f}</strong></div>`;
  });
  html += '</div>';
  analisesDiv.innerHTML = html;
}

// -----------------------------------------------------------------------------
// Inicialização UI
// -----------------------------------------------------------------------------
criarInputsPartidas();
renderizarTabela();
exibirAnalises();

// botões
document.getElementById('simularCampeonato').addEventListener('click', () => {
  if (!confirm('Simular campeonato com base nas forças atuais? (Esta ação usa as últimas partidas que você salvou, se existirem)')) return;
  simularCampeonato();
});
document.getElementById('resetSimulacao').addEventListener('click', () => {
  if (!confirm('Resetar simulação e voltar à tabela base?')) return;
  resetSimulacao();
});
