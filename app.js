// App RVC / CVR: apoio à decisão clínica na segurança vascular cervical (PT e EN).
// Os dados clínicos ficam só na memória desta página: nada é guardado no aparelho nem enviado.
// Só a língua escolhida fica guardada no aparelho.
(() => {
  let LANG = localStorage.getItem("rvc-lang") === "en" ? "en" : "pt";
  const L = (pt, en) => (LANG === "en" ? en : pt);
  const tx = (i) => L(i.txt, i.en);
  const nt = (i) => L(i.nota, i.notaEn);
  const PASSOS = [
    ["observacao", "Observação", "Observation"], ["historia", "História", "History"], ["hipotese", "Hipótese", "Hypothesis"],
    ["exame", "Exame", "Examination"], ["nivel", "Nível", "Level"], ["registo", "Registo", "Record"]
  ];
  const ORIGEM = { E: ["Evidência publicada", "Published evidence"], C: ["Consenso IFOMPT", "IFOMPT consensus"], P: ["Proposta do autor", "Author's proposal"] };
  const vista = document.getElementById("vista");
  const passosEl = document.getElementById("passos");

  const novo = () => ({
    passo: "inicio", inicio: null, horas: {}, v: {}, campos: {}, coerente: false,
    pa: {}, ex: {}, lado: {}, mecanica: "", hip: "", grau: "", nivel: "", just: "",
    clinico: "", doente: "", notas: "", snHora: ""
  });
  let S = novo();

  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const loc = () => L("pt-PT", "en-GB");
  const hora = (d = new Date()) => d.toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" });
  const dataHoje = (d = new Date()) => d.toLocaleDateString(loc());
  const selo = (o) => o ? `<abbr class="origem o${o}" title="${L(...ORIGEM[o])}">${o}</abbr>` : "";
  const tocou = (sec) => { if (!S.inicio) S.inicio = new Date(); S.horas[sec] = hora(); };
  const num = (x) => { const n = parseFloat(x); return Number.isFinite(n) ? n : null; };
  const NA = () => L("não indicado", "not recorded");
  const LADOS = { direito: "right", esquerdo: "left", bilateral: "bilateral" };
  const lado = (id) => S.lado[id] ? ` (${L(S.lado[id], LADOS[S.lado[id]])})` : "";
  const EXV = { n: ["Normal", "Normal"], l: ["Limítrofe", "Borderline"], a: ["Alterado", "Abnormal"] };
  const GRAUS = [["Baixo", "Low"], ["Moderado", "Moderate"], ["Alto", "High"]];
  const corte = `${RVC.paCorte.sis}/${RVC.paCorte.dia} mmHg`;

  // Critérios assinalados, com o nível a que pertencem (0 = só registo).
  function criterios() {
    const c = [];
    const add = (txt, nivel, origem) => c.push({ txt, nivel, origem });
    RVC.observacao.forEach((i) => S.v[i.id] && add(tx(i), i.nivel, i.origem));
    const pd = RVC.padrao.filter((i) => S.v[i.id]);
    if (S.coerente) add(L("Padrão vascular coerente na história", "Coherent vascular pattern in the history"), 1, "E");
    else if (pd.length) add(L("Elemento do padrão vascular: ", "Element of the vascular pattern: ") + pd.map((i) => tx(i).toLowerCase()).join(", "), 2, "P");
    RVC.quatro.forEach((i) => S.v[i.id] && add(tx(i), i.nivel, i.origem));
    RVC.fundo.forEach((i) => S.v[i.id] && add(tx(i), i.nivel, i.origem));
    RVC.cvj.forEach((i) => S.v[i.id] && add(L("Instabilidade craniovertebral: ", "Craniovertebral instability: ") + tx(i).toLowerCase(), i.nivel, i.origem));
    RVC.diferencial.forEach((i) => S.v[i.id] && add(tx(i), i.nivel, i.origem));
    if (paAlta() && !S.v.f_hta) add(L(`PA de ${corte} ou mais sem hipertensão conhecida`, `BP ${corte} or higher without known hypertension`), 3, "P");
    else if (paAlta()) add(L(`PA de ${corte} ou mais (hipertensão conhecida)`, `BP ${corte} or higher (known hypertension)`), 0, "C");
    RVC.exame.forEach((i) => {
      if (S.ex[i.id] === "l") add(L("Achado limítrofe: ", "Borderline finding: ") + tx(i) + lado(i.id), 2, "C");
      if (S.ex[i.id] === "a") add(L("Achado alterado: ", "Abnormal finding: ") + tx(i) + lado(i.id), 1, "C");
    });
    RVC.alarmes.forEach((i) => S.v[i.id] && add(tx(i), 1, "E"));
    return c;
  }
  const psicoN = () => RVC.yellow.filter((i) => S.v[i.id]).length;
  const psicoG = () => RVC.psicoGrupos.find((g) => psicoN() <= g.ate);
  const grupoNome = () => L(psicoG().nome, psicoG().en).toLowerCase();
  const psicoTexto = () => `${psicoN()} ${L("de", "of")} ${RVC.yellow.length}, ${L("grupo", "group")} ${grupoNome()}. ${L(psicoG().plano, psicoG().planoEn)}`;
  const psico = () => `<p class="psico psico-${psicoG().cls}"><strong>${psicoN()} ${L("de", "of")} ${RVC.yellow.length}: ${L("grupo", "group")} ${grupoNome()}</strong><br>${L(psicoG().plano, psicoG().planoEn)}</p>
    <p class="nota">${L("Grupos propostos: 0 a 2 baixo, 3 a 5 médio, 6 a 9 alto. Proposta do autor, a validar.", "Proposed groups: 0 to 2 low, 3 to 5 medium, 6 to 9 high. Author's proposal, to be validated.")}</p>`;
  function paAlta() {
    const { dS, dD, eS, eD } = S.pa;
    return [[dS, dD], [eS, eD]].some(([s, d]) => (num(s) ?? 0) >= RVC.paCorte.sis || (num(d) ?? 0) >= RVC.paCorte.dia);
  }
  function paDiferenca() {
    const a = num(S.pa.dS), b = num(S.pa.eS);
    return a != null && b != null && Math.abs(a - b) > 15;
  }
  const paragem = () =>
    [...RVC.observacao, ...RVC.diferencial].some((i) => i.paragem && S.v[i.id]) || RVC.alarmes.some((i) => S.v[i.id]);
  const maxNivel = () => { const n = criterios().map((c) => c.nivel).filter((x) => x > 0); return n.length ? Math.min(...n) : 4; };
  const nvNome = (n) => L(RVC.niveis[n].nome, RVC.niveis[n].en);
  const nvAcao = (n) => L(RVC.niveis[n].acao, RVC.niveis[n].acaoEn);

  // Peças de interface
  const caixa = (i, sec) => {
    const campos = L(i.campos, i.camposEn);
    return `
    <label class="item${S.v[i.id] ? " sim" : ""}">
      <input type="checkbox" data-v="${i.id}" data-sec="${sec}" ${S.v[i.id] ? "checked" : ""}>
      <span class="item-txt"><span>${esc(tx(i))} ${selo(i.origem)}</span>${nt(i) ? `<small>${esc(nt(i))}</small>` : ""}</span>
    </label>
    ${campos && S.v[i.id] ? `<div class="subcampos">${campos.map((c, k) =>
      `<label>${esc(c)}<input type="text" data-campo="${i.id}_${k}" data-sec="${sec}" value="${esc(S.campos[i.id + "_" + k])}"></label>`).join("")}</div>` : ""}`;
  };
  const grupo = (titulo, lista, sec, nota = "") => `
    <section class="cartao"><h2>${titulo}</h2>${nota ? `<p class="nota">${nota}</p>` : ""}
    <div class="itens">${lista.map((i) => caixa(i, sec)).join("")}</div>
    <p class="nota-normal">${L("Sem assinalar = sem alteração (fica registado assim).", "Unticked = no abnormality (recorded as such).")}</p></section>`;
  const banner = () => paragem() ? `
    <div class="paragem" role="alert" id="paragem" tabindex="-1">
      <strong>${L("Parar. Sinal de alarme assinalado.", "Stop. Alarm sign recorded.")}</strong>
      <span>${L("Não completar o exame. Ligar 112. O doente não conduz.", "Do not complete the examination. Call 112 (or your local emergency number). The patient must not drive.")}</span>
      <a class="btn b112" href="tel:112">${L("Ligar 112", "Call 112")}</a>
    </div>` : "";
  const navegar = (ant, seg) => `
    <div class="nav">${ant ? `<button class="btn sec" data-ir="${ant}">${L("Voltar", "Back")}</button>` : "<span></span>"}
    ${seg ? `<button class="btn" data-ir="${seg}">${L("Seguinte", "Next")}</button>` : ""}</div>`;
  const etapa = (n, pt, en, sub_pt, sub_en) => `<div class="abertura"><span class="rotulo">${L("Etapa", "Step")} ${n}</span><h1>${L(pt, en)}</h1><p>${L(sub_pt, sub_en)}</p></div>`;

  const ECRAS = {
    inicio: () => `
      <div class="abertura">
        <span class="rotulo">${L("Raciocínio Vascular Cervical para terapia manual", "Cervical Vascular Reasoning for Manual Therapy")}</span>
        <h1>${L("Treino do raciocínio vascular cervical", "Training in cervical vascular reasoning")}</h1>
        <p>${L("Ferramenta de ensino e formação: treina o raciocínio da entrada do doente ao registo, com história, exame dirigido, nível de preocupação e safety netting.", "Teaching and training tool: practises reasoning from the moment the patient walks in to the record, with history, targeted examination, level of concern and safety netting.")}</p>
      </div>
      <section class="cartao aviso"><span class="rotulo">${L("Antes de começar", "Before you start")}</span><ul>
        <li><strong>${L("Ferramenta de ensino e formação, em teste. Não é um dispositivo médico, não faz diagnóstico e não substitui o juízo clínico nem a avaliação médica.", "Teaching and training tool, in testing. It is not a medical device, does not diagnose and does not replace clinical judgement or medical assessment.")}</strong></li>
        <li>${L("O nível é escolhido por si; a app só organiza o raciocínio.", "You choose the level; the app only organises the reasoning.")}</li>
        <li>${L("A segurança está na história, num exame dirigido e numa decisão registada, nunca num teste.", "Safety lies in the history, a targeted examination and a recorded decision, never in a single test.")}</li>
        <li>${L("Os dados ficam só nesta página. Ao fechar ou recarregar, perdem-se: guarde o registo em PDF.", "Data stay on this page only. Closing or reloading erases them: save the record as PDF.")}</li>
      </ul></section>
      <section class="cartao"><h2>${L("Legenda de origem", "Source key")}</h2><div class="legenda">
        ${["E", "C", "P"].map((o) => `<span>${selo(o)} ${L(...ORIGEM[o])}</span>`).join("")}</div></section>
      <button class="btn" data-ir="observacao">${L("Nova avaliação", "New assessment")}</button>
      <p class="aviso-final">${L("Versão", "Version")} ${RVC.versao}. ${L("Ferramenta educativa em teste; não validada.", "Educational tool in testing; not validated.")}</p>`,

    observacao: () => banner() + etapa(1, "Observação à entrada", "Observation on arrival", "Desde que o doente entra, antes de perguntar.", "From the moment the patient walks in, before asking anything.") + `
      ${grupo(L("O que observou", "What you observed"), RVC.observacao, "observacao")}
      ${navegar("inicio", "historia")}`,

    historia: () => banner() + etapa(2, "História", "History", "É aqui que se decide. Um exame normal não baixa a suspeita criada pela história.", "This is where the decision is made. A normal examination does not lower suspicion raised by the history.") + `
      <section class="cartao"><h2>${L("Padrão da dor", "Pain pattern")}</h2>
        <div class="itens">${RVC.padrao.map((i) => caixa({ ...i, origem: "E" }, "historia")).join("")}</div>
        <label class="item destaque${S.coerente ? " sim" : ""}"><input type="checkbox" data-coerente data-sec="historia" ${S.coerente ? "checked" : ""}>
        <span class="item-txt"><span>${L("No meu juízo, o padrão vascular é coerente", "In my judgement, the vascular pattern is coherent")} ${selo("P")}</span><small>${L("Leva ao nível 1. Um elemento isolado leva ao nível 2.", "Leads to level 1. A single element leads to level 2.")}</small></span></label>
      </section>
      ${grupo(L("As quatro perguntas obrigatórias", "The four mandatory questions"), RVC.quatro, "historia", L("Quase sempre omitidas. A quarta (enxaqueca, contraceção oral, tecido conjuntivo) está nos fatores de fundo.", "Almost always omitted. The fourth (migraine, oral contraceptive, connective tissue) is under background factors."))}
      ${grupo(L("Fatores de fundo", "Background factors"), RVC.fundo, "historia", L("A ausência de fatores cardiovasculares clássicos não tranquiliza: na dissecação pesam o trauma, a infeção e a enxaqueca.", "Absence of classic cardiovascular factors is not reassuring: in dissection, trauma, infection and migraine weigh most."))}
      ${grupo(L("Instabilidade craniovertebral", "Craniovertebral instability"), RVC.cvj, "historia", L("Os testes ligamentares foram retirados; a triagem faz-se pela história e pela observação.", "Ligament tests have been withdrawn; screening relies on history and observation."))}
      ${grupo(L("Diferencial: outras patologias graves", "Differential: other serious pathology"), RVC.diferencial, "historia")}
      ${grupo(L("Yellow flags: rastreio psicossocial RVC ", "Yellow flags: CVR psychosocial screen ") + selo("P"), RVC.yellow, "historia", L("Perguntar ao doente. Não muda o nível vascular; muda a comunicação e o plano. Perguntas originais, ainda não validadas.", "Ask the patient. It does not change the vascular level; it changes communication and the plan. Original questions, not yet validated."))}
      <section class="cartao"><h2>${L("Resultado do rastreio", "Screening result")}</h2>${psico()}</section>
      ${navegar("observacao", "hipotese")}`,

    hipotese: () => banner() + etapa(3, "Hipótese antes do exame", "Hypothesis before the examination", "Escreva a hipótese e o grau de suspeita. O exame vai testá-la.", "Write your hypothesis and level of suspicion. The examination will test it.") + `
      <section class="cartao"><label class="campo">${L("Hipótese de trabalho", "Working hypothesis")}<textarea data-hip data-sec="hipotese" rows="3">${esc(S.hip)}</textarea></label>
      <fieldset class="opcoes"><legend>${L("Apoio à hipótese vascular (Framework IFOMPT)", "Support for a vascular hypothesis (IFOMPT Framework)")}</legend>
      ${GRAUS.map(([pt, en], k) => `<label><input type="radio" name="grau" value="${k}" data-grau data-sec="hipotese" ${S.grau === String(k) ? "checked" : ""}> ${L(pt, en)}</label>`).join("")}
      </fieldset></section>
      ${navegar("historia", "exame")}`,

    exame: () => banner() + etapa(4, "Exame dirigido", "Targeted examination", "Pares cranianos por território, 3 a 4 minutos, sempre a comparar lados.", "Cranial nerves by territory, 3 to 4 minutes, always comparing sides.") + `
      <section class="cartao alarme"><h2>${L("Sinais de paragem", "Stop signs")}</h2><div class="itens">
        ${RVC.alarmes.map((i) => caixa({ ...i, origem: "E" }, "exame")).join("")}</div></section>
      <section class="cartao"><h2>${L("Pressão arterial (mmHg)", "Blood pressure (mmHg)")}</h2>
        <div class="pa">
          <span>${L("Direito", "Right")}</span><input inputmode="numeric" placeholder="${L("Sist.", "Sys.")}" data-pa="dS" data-sec="exame" value="${esc(S.pa.dS)}"><input inputmode="numeric" placeholder="${L("Diast.", "Dia.")}" data-pa="dD" data-sec="exame" value="${esc(S.pa.dD)}">
          <span>${L("Esquerdo", "Left")}</span><input inputmode="numeric" placeholder="${L("Sist.", "Sys.")}" data-pa="eS" data-sec="exame" value="${esc(S.pa.eS)}"><input inputmode="numeric" placeholder="${L("Diast.", "Dia.")}" data-pa="eD" data-sec="exame" value="${esc(S.pa.eD)}">
        </div><div id="pa-aviso">${avisoPA()}</div></section>
      <section class="cartao"><h2>${L("Pares cranianos e exame neurológico", "Cranial nerves and neurological examination")}</h2><p class="nota">${esc(L(RVC.limitrofes, RVC.limitrofesEn))}</p>
        <div class="exame">${RVC.exame.map((i) => `
          <div class="linha-ex">
            <span class="ex-txt">${esc(tx(i))}</span>
            <div class="seg" role="group" aria-label="${esc(tx(i))}">
              ${Object.entries(EXV).map(([k, t]) =>
                `<button type="button" data-ex="${i.id}" data-val="${k}" data-sec="exame" aria-pressed="${S.ex[i.id] === k}" class="v${k}">${L(...t)}</button>`).join("")}
            </div>
            ${S.ex[i.id] === "l" || S.ex[i.id] === "a" ? `<select data-lado="${i.id}" data-sec="exame"><option value="">${L("Lado", "Side")}</option>
              ${Object.entries(LADOS).map(([pt, en]) => `<option value="${pt}" ${S.lado[i.id] === pt ? "selected" : ""}>${L(pt, en)}</option>`).join("")}</select>` : ""}
          </div>`).join("")}</div>
        <button type="button" class="btn texto" data-todos-normais>${L("Marcar os restantes como normais", "Mark the rest as normal")}</button>
      </section>
      <section class="cartao"><h2>${L("Dor mecânica reprodutível?", "Reproducible mechanical pain?")}</h2>
        <fieldset class="opcoes"><legend class="sr">${L("Dor mecânica reprodutível", "Reproducible mechanical pain")}</legend>
        ${[["sim", "Sim", "Yes"], ["nao", "Não", "No"]].map(([v, pt, en]) => `<label><input type="radio" name="mec" value="${v}" data-mec data-sec="exame" ${S.mecanica === v ? "checked" : ""}> ${L(pt, en)}</label>`).join("")}</fieldset>
        <p class="nota">${L("Condição necessária para os níveis 3 e 4.", "Required for levels 3 and 4.")}</p></section>
      ${navegar("hipotese", "nivel")}`,

    nivel: () => {
      const c = criterios(), max = maxNivel();
      const porNivel = (n) => c.filter((x) => x.nivel === n);
      const precisaJust = S.nivel && +S.nivel > max;
      const semMec = S.nivel && +S.nivel >= 3 && S.mecanica !== "sim";
      return banner() + etapa(5, "Nível de preocupação", "Level of concern",
        "Critérios que assinalou, agrupados pelo nível a que pertencem. O nível mais grave com critérios prevalece. A decisão é sua.",
        "The criteria you recorded, grouped by the level they belong to. The most serious level with criteria prevails. The decision is yours.") + `
      ${[1, 2, 3].map((n) => `<section class="cartao nv nv${n}"><h2>${L("Nível", "Level")} ${n}: ${nvNome(n)}</h2>
        ${porNivel(n).length ? `<ul>${porNivel(n).map((x) => `<li>${esc(x.txt)} ${selo(x.origem)}</li>`).join("")}</ul>` : `<p class="nota">${L("Nenhum critério assinalado.", "No criteria recorded.")}</p>`}</section>`).join("")}
      <section class="cartao nv nv4"><h2>${L("Nível", "Level")} 4: ${nvNome(4)}</h2><p class="nota">${L("Dor mecânica reprodutível; história e exame sem alterações.", "Reproducible mechanical pain; unremarkable history and examination.")}</p></section>
      ${porNivel(0).length ? `<section class="cartao"><h2>${L("Registado, sem nível próprio", "Recorded, no level of its own")}</h2><ul>${porNivel(0).map((x) => `<li>${esc(x.txt)}</li>`).join("")}</ul></section>` : ""}
      <section class="cartao"><h2>${L("A sua decisão", "Your decision")}</h2>
        <fieldset class="opcoes col"><legend class="sr">${L("Nível", "Level")}</legend>
        ${[1, 2, 3, 4].map((n) => `<label class="op-nv"><input type="radio" name="nivel" value="${n}" data-nivel data-sec="nivel" ${S.nivel == n ? "checked" : ""}>
          <span><strong>${n}. ${nvNome(n)}</strong><small>${nvAcao(n)}</small></span></label>`).join("")}</fieldset>
        ${precisaJust ? `<p class="alerta">${L(`Escolheu um nível menos grave do que os critérios assinalados (nível ${max}). Justifique no registo.`, `You chose a less serious level than the recorded criteria (level ${max}). Justify it in the record.`)}</p>` : ""}
        ${semMec ? `<p class="alerta">${L("Os níveis 3 e 4 exigem dor mecânica reprodutível, que não está confirmada no exame.", "Levels 3 and 4 require reproducible mechanical pain, which is not confirmed in the examination.")}</p>` : ""}
        <label class="campo">${L("Justificação e raciocínio", "Justification and reasoning")}${precisaJust ? L(" (obrigatório)", " (required)") : ""}<textarea data-just data-sec="nivel" rows="3">${esc(S.just)}</textarea></label>
      </section>
      ${+S.nivel >= 3 ? `<section class="cartao"><h2>${L("Prática segura", "Safe practice")} ${selo("C")}</h2><p>${L(RVC.praticaSegura, RVC.praticaSeguraEn)}</p></section>` : ""}
      ${navegar("exame", "registo")}`;
    },

    registo: () => {
      const c = criterios();
      const falta = !S.nivel ? L("Escolha o nível na etapa 5.", "Choose the level in step 5.") : (+S.nivel > maxNivel() && !S.just.trim()) ? L("Falta a justificação do nível.", "The level justification is missing.") : "";
      const lista = (arr) => { const s = arr.filter((i) => S.v[i.id]); const cp = (i) => L(i.campos, i.camposEn);
        return s.length ? `<ul>${s.map((i) => `<li>${esc(tx(i))}${cp(i) ? " " + cp(i).map((k, n) => S.campos[i.id + "_" + n] ? `(${esc(k)}: ${esc(S.campos[i.id + "_" + n])})` : "").join(" ") : ""}</li>`).join("")}</ul>` : `<p>${L("Sem alteração.", "No abnormality.")}</p>`; };
      const h = (sec) => S.horas[sec] ? ` (${S.horas[sec]})` : "";
      return banner() + `
      <div class="abertura nao-imprimir"><span class="rotulo">${L("Etapas 6 e 7", "Steps 6 and 7")}</span><h1>${L("Registo e safety netting", "Record and safety netting")}</h1>
      <p>${L("Reveja, registe o safety netting e guarde em PDF. Nada fica guardado nesta página.", "Review, record the safety netting and save as PDF. Nothing is stored on this page.")}</p></div>
      ${falta ? `<p class="alerta nao-imprimir">${falta}</p>` : ""}
      <section class="cartao nao-imprimir"><div class="dois">
        <label class="campo">${L("Clínico", "Clinician")}<input type="text" data-cli data-sec="registo" value="${esc(S.clinico)}"></label>
        <label class="campo">${L("Doente (iniciais ou n.º de processo)", "Patient (initials or record number)")}<input type="text" data-doe data-sec="registo" value="${esc(S.doente)}"></label></div>
        <label class="campo">${L("Notas (técnica usada, resposta, encaminhamento)", "Notes (technique used, response, referral)")}<textarea data-notas data-sec="registo" rows="3">${esc(S.notas)}</textarea></label>
        <button class="btn sec" data-sn>${S.snHora ? L("Safety netting dado às ", "Safety netting given at ") + S.snHora : L("Registar safety netting dado agora", "Record safety netting given now")}</button>
      </section>
      <article class="registo" id="registo">
        <header><h2>${L("Registo do raciocínio: segurança vascular cervical (RVC)", "Reasoning record: cervical vascular safety (CVR)")}</h2>
        <p>${L("Data", "Date")} ${dataHoje(S.inicio || new Date())} · ${L("início", "start")} ${S.inicio ? hora(S.inicio) : NA()} · ${L("clínico", "clinician")} ${esc(S.clinico) || NA()} · ${L("doente", "patient")} ${esc(S.doente) || NA()}</p></header>
        <h3>${L("Observação", "Observation")}${h("observacao")}</h3>${lista(RVC.observacao)}
        <h3>${L("História", "History")}${h("historia")}</h3>
        <p><strong>${L("Padrão da dor:", "Pain pattern:")}</strong> ${RVC.padrao.filter((i) => S.v[i.id]).map(tx).join(", ") || L("sem características vasculares", "no vascular features")}${S.coerente ? L(". Padrão vascular coerente no juízo do clínico.", ". Coherent vascular pattern in the clinician's judgement.") : "."}</p>
        <p><strong>${L("Quatro perguntas:", "Four questions:")}</strong></p>${lista(RVC.quatro)}
        <p><strong>${L("Fatores de fundo:", "Background factors:")}</strong></p>${lista(RVC.fundo)}
        <p><strong>${L("Instabilidade craniovertebral:", "Craniovertebral instability:")}</strong></p>${lista(RVC.cvj)}
        <p><strong>${L("Diferencial:", "Differential:")}</strong></p>${lista(RVC.diferencial)}
        <p><strong>${L("Yellow flags (rastreio psicossocial RVC, não validado):", "Yellow flags (CVR psychosocial screen, not validated):")}</strong> ${psicoTexto()}</p>${lista(RVC.yellow)}
        <h3>${L("Hipótese", "Hypothesis")}${h("hipotese")}</h3><p>${esc(S.hip) || L("Não escrita.", "Not written.")} ${L("Apoio à hipótese vascular:", "Support for a vascular hypothesis:")} ${S.grau !== "" ? L(...GRAUS[S.grau]).toLowerCase() : NA()}.</p>
        <h3>${L("Exame", "Examination")}${h("exame")}</h3>
        <p><strong>${L("PA:", "BP:")}</strong> ${[[L("direito", "right"), S.pa.dS, S.pa.dD], [L("esquerdo", "left"), S.pa.eS, S.pa.eD]].filter(([, a, b]) => a || b).map(([l, a, b]) => `${l} ${esc(a) || "?"}/${esc(b) || "?"} mmHg`).join(", ") || L("não medida", "not measured")}.</p>
        <p><strong>${L("Sinais de paragem:", "Stop signs:")}</strong> ${RVC.alarmes.filter((i) => S.v[i.id]).map(tx).join(", ") || L("ausentes", "absent")}.</p>
        <table><tbody>${RVC.exame.map((i) => `<tr><td>${esc(tx(i))}</td><td>${S.ex[i.id] ? L(...EXV[S.ex[i.id]]) : L("Não examinado", "Not examined")}${lado(i.id)}</td></tr>`).join("")}</tbody></table>
        <p><strong>${L("Dor mecânica reprodutível:", "Reproducible mechanical pain:")}</strong> ${S.mecanica ? L(S.mecanica === "sim" ? "sim" : "não", S.mecanica === "sim" ? "yes" : "no") : NA()}.</p>
        <h3>${L("Decisão", "Decision")}${h("nivel")}</h3>
        <p><strong>${L("Critérios assinalados:", "Recorded criteria:")}</strong></p>${c.length ? `<ul>${c.map((x) => `<li>${esc(x.txt)}${x.nivel ? ` (${L("nível", "level")} ${x.nivel})` : ""}</li>`).join("")}</ul>` : `<p>${L("Nenhum.", "None.")}</p>`}
        <p><strong>${L("Nível escolhido:", "Chosen level:")}</strong> ${S.nivel ? S.nivel + ". " + nvNome(S.nivel) : L("não escolhido", "not chosen")}.</p>
        ${S.nivel ? `<p><strong>${L("Ação:", "Action:")}</strong> ${nvAcao(S.nivel)}</p>` : ""}
        <p><strong>${L("Justificação:", "Justification:")}</strong> ${esc(S.just) || NA()}</p>
        <p><strong>${L("Notas:", "Notes:")}</strong> ${esc(S.notas) || NA()}</p>
        <p><strong>Safety netting:</strong> ${S.snHora ? L("dado às ", "given at ") + S.snHora : L("não registado", "not recorded")}.</p>
        <p class="rodape-reg">${L(`Gerado pela ferramenta educativa RVC ${RVC.versao}, Osteopata João Martins. Ferramenta de ensino e formação; não é dispositivo médico; a decisão é do clínico.`, `Generated by the CVR educational tool ${RVC.versao}, João Martins, Osteopath. Teaching and training tool; not a medical device; the decision rests with the clinician.`)}</p>
      </article>
      <article class="folha" id="folha">
        <h2>${L("Sinais para procurar ajuda já", "Signs to get help now")}</h2>
        <p>${L("Depois da consulta, se tiver algum destes sinais, <strong>ligue 112</strong> e não conduza:", "After your appointment, if you have any of these signs, <strong>call 112 (or your local emergency number)</strong> and do not drive:")}</p>
        <ul>${RVC.safetyNetting.map((t) => `<li>${L(...t)}</li>`).join("")}</ul>
        <p>${L("Se a dor piorar ou mudar de forma, contacte o seu osteopata ou o seu médico nas próximas 24 horas.", "If the pain gets worse or changes, contact your osteopath or doctor within 24 hours.")}</p>
        <p class="contacto">${L("Contacto do clínico:", "Clinician contact:")} ${esc(S.clinico) || "______________________"} · ${L("Telefone:", "Phone:")} ______________________</p>
      </article>
      <div class="nav nao-imprimir">
        <button class="btn" data-imprimir="registo">${L("Guardar registo em PDF", "Save record as PDF")}</button>
        <button class="btn sec" data-imprimir="folha">${L("Folha para o doente", "Patient leaflet")}</button>
      </div>
      <div class="nav nao-imprimir"><button class="btn sec" data-ir="nivel">${L("Voltar", "Back")}</button><button class="btn texto" data-novo>${L("Nova avaliação", "New assessment")}</button></div>`;
    }
  };

  function avisoPA() {
    const a = [];
    if (paAlta()) a.push(L(
      `PA de ${corte} ou mais. ${S.v.f_hta ? "Hipertensão conhecida." : "Sem hipertensão conhecida: fator de fundo (nível 3) e aconselhar o médico de família."} Interpretar no contexto. NICE: 180/120 mmHg ou mais tem critérios de avaliação no próprio dia.`,
      `BP ${corte} or higher. ${S.v.f_hta ? "Known hypertension." : "No known hypertension: background factor (level 3); advise seeing the GP."} Interpret in context. NICE: 180/120 mmHg or higher has its own same-day assessment criteria.`));
    if (paDiferenca()) a.push(L("Diferença entre braços acima de 15 mmHg: repetir a medição.", "Difference between arms above 15 mmHg: repeat the measurement."));
    return a.map((t) => `<p class="alerta">${t}</p>`).join("");
  }

  function cabecalho() {
    document.documentElement.lang = L("pt-PT", "en-GB");
    document.title = L("Osteopata João Martins · RVC", "João Martins, Osteopath · CVR");
    document.getElementById("marca-nome").textContent = L("Osteopata João Martins", "João Martins, Osteopath");
    document.getElementById("marca-app").textContent = L("RVC · Raciocínio Vascular Cervical", "CVR · Cervical Vascular Reasoning");
    document.getElementById("rodape").textContent = L(
      "Osteopata João Martins, DO, MSc · Ferramenta de ensino e formação, em teste. Não é dispositivo médico nem substitui o juízo clínico. Os dados não saem deste aparelho.",
      "João Martins, Osteopath, DO, MSc · Teaching and training tool, in testing. Not a medical device and does not replace clinical judgement. Data never leave this device.");
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === LANG)));
  }

  function mostrar(passo, focar = true) {
    S.passo = passo;
    cabecalho();
    vista.innerHTML = ECRAS[passo]();
    passosEl.innerHTML = PASSOS.map(([id, pt, en], k) =>
      `<button type="button" data-ir="${id}" aria-current="${id === passo ? "step" : "false"}">${k + 1}. ${L(pt, en)}</button>`).join("");
    if (focar) window.scrollTo(0, 0);
  }
  const redesenhar = () => { const y = window.scrollY; mostrar(S.passo, false); window.scrollTo(0, y); };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.dataset.lang) { LANG = t.dataset.lang; localStorage.setItem("rvc-lang", LANG); redesenhar(); }
    else if (t.dataset.ir) { if (t.dataset.ir === "observacao" && !S.inicio) S.inicio = new Date(); mostrar(t.dataset.ir); }
    else if (t.dataset.ex) { S.ex[t.dataset.ex] = S.ex[t.dataset.ex] === t.dataset.val ? "" : t.dataset.val; tocou("exame"); redesenhar(); }
    else if (t.hasAttribute("data-todos-normais")) { RVC.exame.forEach((i) => { if (!S.ex[i.id]) S.ex[i.id] = "n"; }); tocou("exame"); redesenhar(); }
    else if (t.hasAttribute("data-sn")) { S.snHora = hora(); redesenhar(); }
    else if (t.dataset.imprimir) { document.body.dataset.imprimir = t.dataset.imprimir; redesenhar(); window.print(); }
    else if (t.hasAttribute("data-novo")) { if (confirm(L("Apagar esta avaliação e começar outra?", "Delete this assessment and start a new one?"))) { S = novo(); mostrar("inicio"); } }
  });

  document.addEventListener("change", (e) => {
    const t = e.target, sec = t.dataset.sec;
    if (!sec) return;
    tocou(sec);
    const antes = paragem();
    if (t.dataset.v) S.v[t.dataset.v] = t.checked;
    else if (t.hasAttribute("data-coerente")) S.coerente = t.checked;
    else if (t.hasAttribute("data-grau")) S.grau = t.value;
    else if (t.hasAttribute("data-mec")) S.mecanica = t.value;
    else if (t.hasAttribute("data-nivel")) S.nivel = t.value;
    else if (t.dataset.lado) S.lado[t.dataset.lado] = t.value;
    else return;
    redesenhar();
    if (!antes && paragem()) { window.scrollTo(0, 0); document.getElementById("paragem")?.focus(); }
  });

  document.addEventListener("input", (e) => {
    const t = e.target, sec = t.dataset.sec;
    if (!sec) return;
    tocou(sec);
    if (t.dataset.campo) S.campos[t.dataset.campo] = t.value;
    else if (t.dataset.pa) { S.pa[t.dataset.pa] = t.value; document.getElementById("pa-aviso").innerHTML = avisoPA(); }
    else if (t.hasAttribute("data-hip")) S.hip = t.value;
    else if (t.hasAttribute("data-just")) S.just = t.value;
    else if (t.hasAttribute("data-cli")) S.clinico = t.value;
    else if (t.hasAttribute("data-doe")) S.doente = t.value;
    else if (t.hasAttribute("data-notas")) S.notas = t.value;
  });

  window.addEventListener("beforeunload", (e) => { if (S.inicio) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("afterprint", () => { delete document.body.dataset.imprimir; });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => r.update());
  mostrar("inicio");
})();
