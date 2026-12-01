// Conteúdo clínico da app RVC / CVR. Tudo vem do framework (documento de 30 nov 2026).
// Cada texto tem português (txt, nota, campos) e inglês (en, notaEn, camposEn).
// Origem: E = evidência publicada, C = consenso IFOMPT, P = proposta do autor.
// "nivel" = nível de preocupação a que o critério pertence (0 = só registo).
const RVC = {
  versao: "0.4, 1 dez 2026",

  observacao: [
    { id: "obs_marcha", txt: "Marcha alterada", en: "Abnormal gait", nivel: 1, origem: "C", paragem: true },
    { id: "obs_equil", txt: "Desequilíbrio", en: "Loss of balance", nivel: 1, origem: "C", paragem: true },
    { id: "obs_fala", txt: "Fala alterada (disartria, disfasia)", en: "Abnormal speech (dysarthria, dysphasia)", nivel: 1, origem: "C", paragem: true },
    { id: "obs_cabeca", txt: "Segura a cabeça ou o pescoço, ansiedade ao mexer", en: "Supports head or neck, anxious about moving", nivel: 2, origem: "C",
      nota: "Comportamento sugestivo de instabilidade craniovertebral (Framework IFOMPT).", notaEn: "Behaviour suggestive of craniovertebral instability (IFOMPT Framework)." }
  ],

  padrao: [
    { id: "pd_subito", txt: "Início súbito", en: "Sudden onset" },
    { id: "pd_diferente", txt: "Dor “diferente de todas”", en: "Pain “unlike any other”" },
    { id: "pd_despro", txt: "Desproporcionada", en: "Disproportionate" },
    { id: "pd_analg", txt: "Má resposta à analgesia", en: "Poor response to analgesia" },
    { id: "pd_progr", txt: "Progressiva", en: "Progressive" },
    { id: "pd_semgat", txt: "Sem gatilho mecânico", en: "No mechanical trigger" }
  ],

  quatro: [
    { id: "q_neuro", txt: "Sintomas neurológicos transitórios no último mês", en: "Transient neurological symptoms in the last month",
      nota: "Presentes em 67% dos casos (Thomas 2015).", notaEn: "Present in 67% of cases (Thomas 2015).",
      campos: ["Quais", "Data"], camposEn: ["Which", "Date"], nivel: 2, origem: "E" },
    { id: "q_trauma", txt: "Trauma cervical ligeiro nas últimas 3 semanas", en: "Minor neck trauma in the last 3 weeks",
      nota: "64% vs 7%, OR 23,53 (Thomas 2011). No desporto: quedas, choques, estrangulamentos, chaves cervicais.",
      notaEn: "64% vs 7%, OR 23.53 (Thomas 2011). In sport: falls, collisions, chokes, neck cranks.",
      campos: ["Tipo", "Data"], camposEn: ["Type", "Date"], nivel: 2, origem: "E" },
    { id: "q_infecao", txt: "Infeção recente", en: "Recent infection",
      nota: "A “otite” pode ser o pródromo. Registar data e forma de diagnóstico.", notaEn: "An “ear infection” may be the prodrome. Record date and how it was diagnosed.",
      campos: ["Data", "Forma de diagnóstico"], camposEn: ["Date", "How diagnosed"], nivel: 2, origem: "E" }
  ],

  fundo: [
    { id: "f_enxaq", txt: "Enxaqueca", en: "Migraine", nivel: 3, origem: "E", nota: "Certeza moderada como fator de risco (Jacobs 2025).", notaEn: "Moderate certainty as a risk factor (Jacobs 2025)." },
    { id: "f_co_tab", txt: "Contraceção oral atual com tabaco", en: "Current oral contraceptive and smoking", nivel: 3, origem: "P" },
    { id: "f_co", txt: "Contraceção oral atual (sem tabaco)", en: "Current oral contraceptive (no smoking)", nivel: 3, origem: "E" },
    { id: "f_dtc", txt: "Doença do tecido conjuntivo, suspeita ou conhecida", en: "Connective tissue disorder, suspected or known", nivel: 3, origem: "E" },
    { id: "f_anom", txt: "Anomalia vascular conhecida", en: "Known vascular anomaly", nivel: 3, origem: "E" },
    { id: "f_tab", txt: "Fumador atual ou antigo", en: "Current or past smoker", nivel: 0, origem: "E" },
    { id: "f_hta", txt: "Hipertensão conhecida", en: "Known hypertension", nivel: 0, origem: "E" },
    { id: "f_col", txt: "Colesterol elevado", en: "High cholesterol", nivel: 0, origem: "E" },
    { id: "f_fam", txt: "História familiar de AVC", en: "Family history of stroke", nivel: 0, origem: "E" }
  ],

  cvj: [
    { id: "cvj_ar", txt: "Artrite reumatoide", en: "Rheumatoid arthritis", nivel: 2, origem: "C" },
    { id: "cvj_t21", txt: "Trissomia 21", en: "Down syndrome", nivel: 2, origem: "C" },
    { id: "cvj_trauma", txt: "Trauma cervical (qualquer, não só ligeiro)", en: "Neck trauma (any, not only minor)", nivel: 2, origem: "C" }
  ],

  diferencial: [
    { id: "d_trovoada", txt: "Cefaleia em trovoada (hemorragia subaracnoideia, vasoconstrição reversível)", en: "Thunderclap headache (subarachnoid haemorrhage, reversible vasoconstriction)", nivel: 1, origem: "C", paragem: true },
    { id: "d_acg", txt: "Dor temporal, claudicação da mandíbula, sintomas visuais (arterite de células gigantes)", en: "Temporal pain, jaw claudication, visual symptoms (giant cell arteritis)", nivel: 1, origem: "C" },
    { id: "d_jug", txt: "Febre e tumefação no ângulo da mandíbula (trombose da jugular)", en: "Fever and swelling at the angle of the jaw (jugular thrombosis)", nivel: 1, origem: "C" },
    { id: "d_outra", txt: "Suspeita de tumor, siringomielia, artrite inflamatória ou outra patologia grave", en: "Suspected tumour, syringomyelia, inflammatory arthritis or other serious pathology", nivel: 2, origem: "P" }
  ],

  // Rastreio psicossocial RVC: perguntas originais, inspiradas nos domínios dos
  // instrumentos de estratificação (STarT MSK, Örebro). Proposta do autor, NÃO validada.
  yellow: [
    { id: "y_medo", txt: "Acha que mexer o pescoço o pode piorar ou danificar?", en: "Do you think moving your neck could make it worse or damage it?", nota: "Medo do movimento", notaEn: "Fear of movement" },
    { id: "y_catas", txt: "Tem pensado que a dor nunca vai passar ou que é algo grave?", en: "Have you been thinking the pain will never go away or that it is something serious?", nota: "Catastrofização", notaEn: "Catastrophising" },
    { id: "y_ans", txt: "Nas últimas 2 semanas, sentiu-se nervoso ou preocupado a maior parte do tempo?", en: "In the last 2 weeks, have you felt nervous or worried most of the time?", nota: "Ansiedade", notaEn: "Anxiety" },
    { id: "y_humor", txt: "Nas últimas 2 semanas, sentiu-se em baixo ou sem interesse pelas coisas?", en: "In the last 2 weeks, have you felt down or lost interest in things?", nota: "Humor", notaEn: "Mood" },
    { id: "y_impacto", txt: "A dor impede-o de trabalhar, treinar ou fazer as tarefas do dia a dia?", en: "Does the pain stop you working, training or doing daily tasks?", nota: "Impacto na função", notaEn: "Impact on function" },
    { id: "y_sono", txt: "A dor está a estragar o seu sono?", en: "Is the pain spoiling your sleep?", nota: "Sono", notaEn: "Sleep" },
    { id: "y_dur", txt: "A dor dura há mais de 3 meses, ou já teve vários episódios como este?", en: "Has the pain lasted more than 3 months, or have you had several episodes like this?", nota: "Persistência", notaEn: "Persistence" },
    { id: "y_expect", txt: "Acha que só um tratamento específico (por exemplo, manipulação) o pode resolver?", en: "Do you think only one specific treatment (for example, manipulation) can fix it?", nota: "Expectativas", notaEn: "Expectations" },
    { id: "y_contexto", txt: "Há conflito no trabalho, baixa médica, seguro ou processo ligado a esta dor?", en: "Is there a work conflict, sick leave, insurance or legal claim linked to this pain?", nota: "Contexto laboral e legal", notaEn: "Work and legal context" }
  ],
  psicoGrupos: [
    { ate: 2, cls: "baixo", nome: "Baixo", en: "Low", plano: "Explicar, tranquilizar e promover a autogestão e o movimento.", planoEn: "Explain, reassure and promote self-management and movement." },
    { ate: 5, cls: "medio", nome: "Médio", en: "Medium", plano: "Tratamento com educação sobre a dor e regresso gradual à atividade; rever na sessão seguinte.", planoEn: "Treatment with pain education and graded return to activity; review at the next session." },
    { ate: 9, cls: "alto", nome: "Alto", en: "High", plano: "Abordagem psicologicamente informada; considerar articulação com o médico de família ou psicologia.", planoEn: "Psychologically informed approach; consider liaising with the GP or psychology." }
  ],

  exame: [
    { id: "x_ii", txt: "II: acuidade e campos visuais", en: "II: visual acuity and fields" },
    { id: "x_pupilas", txt: "Pupilas e pálpebras, luz ambiente e ténue (Horner parcial)", en: "Pupils and eyelids, room and dim light (partial Horner)" },
    { id: "x_oculo", txt: "III, IV, VI: movimentos oculares, diplopia", en: "III, IV, VI: eye movements, diplopia" },
    { id: "x_nist", txt: "Nistagmo", en: "Nystagmus" },
    { id: "x_v", txt: "V: sensibilidade facial", en: "V: facial sensation" },
    { id: "x_vii", txt: "VII: mímica facial", en: "VII: facial expression" },
    { id: "x_viii", txt: "VIII: audição", en: "VIII: hearing" },
    { id: "x_ix", txt: "IX, X: voz, deglutição, palato", en: "IX, X: voice, swallowing, palate" },
    { id: "x_xi", txt: "XI: trapézio e esternocleidomastoideu", en: "XI: trapezius and sternocleidomastoid" },
    { id: "x_xii", txt: "XII: língua", en: "XII: tongue" },
    { id: "x_coord", txt: "Coordenação e marcha", en: "Coordination and gait" },
    { id: "x_forca", txt: "Força dos membros", en: "Limb strength" },
    { id: "x_sens", txt: "Sensibilidade do corpo, comparar com a face", en: "Body sensation, compared with the face" },
    { id: "x_carot", txt: "Auscultação carotídea (não palpar com suspeita de dissecação)", en: "Carotid auscultation (do not palpate if dissection is suspected)" }
  ],

  alarmes: [
    { id: "a_horner", txt: "Horner doloroso", en: "Painful Horner syndrome", nota: "O sinal mais discriminativo.", notaEn: "The most discriminating sign." },
    { id: "a_cruzado", txt: "Padrão sensitivo cruzado", en: "Crossed sensory pattern", nota: "Tronco cerebral: parar e chamar emergência.", notaEn: "Brainstem: stop and call emergency services." },
    { id: "a_defice", txt: "Défice focal novo ou em progressão", en: "New or progressing focal deficit", nota: "Já é isquemia instalada.", notaEn: "This is established ischaemia." }
  ],

  limitrofes: "Achado limítrofe = forma ligeira, isolada ou duvidosa de um sinal documentado (Framework IFOMPT, tabelas 4 a 8). Perguntar: é novo? Encaixa num padrão? O resto do quadro aumenta ou diminui a probabilidade?",
  limitrofesEn: "Borderline finding = a mild, isolated or doubtful form of a documented sign (IFOMPT Framework, tables 4 to 8). Ask: is it new? Does it fit a pattern? Does the rest of the picture raise or lower the probability?",

  niveis: {
    1: { nome: "Hipótese vascular suportada", en: "Vascular hypothesis supported",
         acao: "Sem tratamento manual. Com sinal neurológico: 112 e não completar o exame. Sem sinal: avaliação médica no próprio dia.",
         acaoEn: "No manual treatment. With a neurological sign: call 112 (or local emergency number) and do not complete the examination. Without: same-day medical assessment." },
    2: { nome: "Hipótese não resolvida", en: "Hypothesis unresolved",
         acao: "Sem tratamento manual da cervical; outras regiões podem ser tratadas. Avaliação médica no próprio dia ou no seguinte, com safety netting. Técnica cervical suave ou reavaliação adiada não são alternativa.",
         acaoEn: "No manual treatment of the neck; other regions may be treated. Medical assessment the same or next day, with safety netting. Gentle neck technique or delayed reassessment are not alternatives." },
    3: { nome: "Só fator de fundo", en: "Background factor only",
         acao: "Tratar com prática segura; encaminhamento não urgente.", acaoEn: "Treat with safe practice; non-urgent referral." },
    4: { nome: "Sem questão vascular", en: "No vascular concern",
         acao: "Tratar com prática segura e monitorizar.", acaoEn: "Treat with safe practice and monitor." }
  },

  praticaSegura: "Força mínima; amplitude média; sem extensão e rotação sustentadas em fim de amplitude; conforto do doente como limite; monitorização contínua. Alternativas: articulatório, energia muscular, tecidos moles, torácica.",
  praticaSeguraEn: "Minimal force; mid range; no sustained end-range extension and rotation; patient comfort as the limit; continuous monitoring. Alternatives: articulatory, muscle energy, soft tissue, thoracic.",

  safetyNetting: [
    ["Dor de cabeça súbita e muito forte", "Sudden, very severe headache"],
    ["Perda de visão ou visão dupla", "Loss of vision or double vision"],
    ["Dificuldade em falar ou em engolir", "Difficulty speaking or swallowing"],
    ["Fraqueza ou dormência na face, num braço ou numa perna", "Weakness or numbness in the face, an arm or a leg"],
    ["Tontura forte, desequilíbrio ou quedas", "Severe dizziness, loss of balance or falls"],
    ["Pálpebra descaída", "Drooping eyelid"]
  ],

  paCorte: { sis: 150, dia: 95 }
};
