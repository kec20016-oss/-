const STORAGE_KEY = "lab3-pump-simulator-v1";
const PDF_PAGE_WIDTH = 595.28;
const PDF_PAGE_HEIGHT = 841.89;
const REPORT_PAGE_RATIO = PDF_PAGE_HEIGHT / PDF_PAGE_WIDTH;

const pumpProfiles = {
  gear: {
    key: "gear",
    name: "Шестеренний насос",
    shortName: "Шестеренний",
    description:
      "Шестеренні насоси мають сталий робочий об'єм, просту конструкцію та добре працюють у системах середнього тиску. Регулювання подачі зазвичай виконують зміною частоти обертання або перепуском частини рідини.",
    structure:
      "Основні елементи: корпус, ведуча та ведена шестерні, всмоктувальна й нагнітальна порожнини, запобіжний або перепускний клапан.",
    bestUse:
      "Типовий режим: гідросистеми верстатів, мобільна техніка, системи мащення.",
    formulasNote:
      "Для шестеренного насоса подача переважно визначається об'ємом між зубцями і частотою обертання.",
    baseVolEff: 0.91,
    minVolEff: 0.73,
    pressureLeakCoeff: 0.0105,
    baseMechEff: 0.9,
    mechPressureCoeff: 0.0032,
    pulsationBase: 8,
    maxPressure: 16,
    defaults: {
      speed: 1450,
      displacement: 32,
      pressure: 6.5,
      leakage: 4,
      mechanicalLoss: 5
    },
    regulationModes: ["bypass", "speed"]
  },
  plunger: {
    key: "plunger",
    name: "Плунжерний насос",
    shortName: "Плунжерний",
    description:
      "Плунжерні насоси забезпечують високий тиск і точну подачу. Регулювання подачі виконується зміною ходу плунжера або частоти приводу.",
    structure:
      "Основні елементи: плунжер, циліндр, всмоктувальний клапан, нагнітальний клапан, кривошипно-шатунний механізм, регулювальний пристрій ходу.",
    bestUse:
      "Типовий режим: дозувальні та випробувальні установки, подача при високому тиску.",
    formulasNote:
      "Зміна ходу плунжера майже пропорційно впливає на корисний робочий об'єм за цикл.",
    baseVolEff: 0.95,
    minVolEff: 0.8,
    pressureLeakCoeff: 0.0055,
    baseMechEff: 0.92,
    mechPressureCoeff: 0.0022,
    pulsationBase: 15,
    maxPressure: 32,
    defaults: {
      speed: 480,
      displacement: 68,
      pressure: 16,
      leakage: 2,
      mechanicalLoss: 4
    },
    regulationModes: ["stroke", "speed"]
  },
  axial: {
    key: "axial",
    name: "Аксіально-поршневий насос",
    shortName: "Аксіально-поршневий",
    description:
      "Аксіально-поршневі насоси дозволяють плавно змінювати подачу в широкому діапазоні. Це один із найпоширеніших варіантів для регульованих гідроприводів.",
    structure:
      "Основні елементи: блок циліндрів, поршні, похила шайба, сервопоршень або компенсатор тиску, розподільна плита.",
    bestUse:
      "Типовий режим: складні гідроприводи з потребою у змінній подачі та високій енергоефективності.",
    formulasNote:
      "Подача залежить від кута нахилу похилої шайби, який змінює ефективний робочий об'єм.",
    baseVolEff: 0.93,
    minVolEff: 0.78,
    pressureLeakCoeff: 0.0075,
    baseMechEff: 0.91,
    mechPressureCoeff: 0.0028,
    pulsationBase: 9,
    maxPressure: 35,
    defaults: {
      speed: 1500,
      displacement: 45,
      pressure: 18,
      leakage: 3,
      mechanicalLoss: 4.5
    },
    regulationModes: ["swash", "pressureComp", "speed"]
  }
};

const regulationProfiles = {
  bypass: {
    key: "bypass",
    name: "Перепускний клапан",
    label: "Відкриття перепуску, %",
    min: 0,
    max: 60,
    step: 1,
    defaultValue: 12,
    summary:
      "Частина потоку повертається на вхід або в бак. Подача на споживач зменшується, але рециркуляція підвищує нагрів рідини."
  },
  speed: {
    key: "speed",
    name: "Частотне регулювання приводу",
    label: "Коефіцієнт частоти, %",
    min: 50,
    max: 120,
    step: 1,
    defaultValue: 100,
    summary:
      "Частота обертання змінює подачу майже пропорційно. Це один із найенергоефективніших способів регулювання."
  },
  stroke: {
    key: "stroke",
    name: "Зміна ходу плунжера",
    label: "Відносний хід плунжера, %",
    min: 30,
    max: 100,
    step: 1,
    defaultValue: 78,
    summary:
      "Зменшення ходу плунжера знижує робочий об'єм за цикл без значної рециркуляції, тому спосіб вважається точним."
  },
  swash: {
    key: "swash",
    name: "Зміна кута похилої шайби",
    label: "Кутовий коефіцієнт, %",
    min: 20,
    max: 100,
    step: 1,
    defaultValue: 82,
    summary:
      "Зміна кута похилої шайби плавно змінює робочий об'єм насоса і дає широкий діапазон регулювання подачі."
  },
  pressureComp: {
    key: "pressureComp",
    name: "Компенсатор постійного тиску",
    label: "Уставка компенсатора, МПа",
    min: 6,
    max: 30,
    step: 0.5,
    defaultValue: 16,
    summary:
      "Коли тиск досягає заданого рівня, компенсатор автоматично зменшує подачу, змінюючи положення регулювального механізму."
  }
};

const elements = {};
const state = {
  journal: [],
  reportUrl: null
};

function init() {
  bindElements();
  bindEvents();
  restoreState();
  applyTodayToDateField();
  syncRegulationOptions(true);
  updateSimulation();
  renderJournal();
  updateReportStatus();
}

function bindElements() {
  const ids = [
    "pumpType",
    "regulationMode",
    "speed",
    "displacement",
    "pressure",
    "leakage",
    "mechanicalLoss",
    "regulationValue",
    "regulationLabel",
    "regulationValueDisplay",
    "modeSummary",
    "metricTheoreticalFlow",
    "metricActualFlow",
    "metricEfficiency",
    "metricDrivePower",
    "mechanismDiagram",
    "mechanismNarrative",
    "warningBox",
    "pumpTheory",
    "insightsList",
    "plotMode",
    "trendCanvas",
    "journalBody",
    "studentName",
    "studentGroup",
    "teacherName",
    "reportDate",
    "reportStatus",
    "addExperimentButton",
    "runSeriesButton",
    "resetButton",
    "removeLastButton",
    "clearJournalButton",
    "previewPdfButton",
    "downloadPdfButton"
  ];

  ids.forEach((id) => {
    elements[id] = document.getElementById(id);
  });
}

function bindEvents() {
  [
    "speed",
    "displacement",
    "pressure",
    "leakage",
    "mechanicalLoss",
    "regulationValue",
    "plotMode"
  ].forEach((id) => {
    elements[id].addEventListener("input", handleInputChange);
  });

  ["studentName", "studentGroup", "teacherName", "reportDate"].forEach((id) => {
    elements[id].addEventListener("input", saveState);
  });

  elements.pumpType.addEventListener("change", () => {
    applyPumpDefaults();
    syncRegulationOptions();
    updateSimulation();
  });

  elements.regulationMode.addEventListener("change", () => {
    syncRegulationSlider(true);
    updateSimulation();
  });

  elements.addExperimentButton.addEventListener("click", addCurrentExperimentToJournal);
  elements.runSeriesButton.addEventListener("click", addSeriesToJournal);
  elements.resetButton.addEventListener("click", resetCurrentMode);
  elements.removeLastButton.addEventListener("click", removeLastExperiment);
  elements.clearJournalButton.addEventListener("click", clearJournal);
  elements.previewPdfButton.addEventListener("click", () => handlePdfRequest("preview"));
  elements.downloadPdfButton.addEventListener("click", () => handlePdfRequest("download"));
  window.addEventListener("resize", () => drawTrendChart());
}

function handleInputChange() {
  updateSimulation();
  saveState();
}

function restoreState() {
  const saved = safeJsonParse(localStorage.getItem(STORAGE_KEY));
  if (!saved) {
    elements.pumpType.value = "gear";
    applyPumpDefaults();
    return;
  }

  if (saved.form) {
    elements.pumpType.value = saved.form.pumpType || "gear";
    applyPumpDefaults();
    elements.speed.value = saved.form.speed || elements.speed.value;
    elements.displacement.value = saved.form.displacement || elements.displacement.value;
    elements.pressure.value = saved.form.pressure || elements.pressure.value;
    elements.leakage.value = saved.form.leakage || elements.leakage.value;
    elements.mechanicalLoss.value =
      saved.form.mechanicalLoss || elements.mechanicalLoss.value;
  } else {
    elements.pumpType.value = "gear";
    applyPumpDefaults();
  }

  if (Array.isArray(saved.journal)) {
    state.journal = saved.journal;
  }

  if (saved.report) {
    elements.studentName.value = saved.report.studentName || "";
    elements.studentGroup.value = saved.report.studentGroup || "";
    elements.teacherName.value = saved.report.teacherName || "";
    elements.reportDate.value = saved.report.reportDate || "";
  }
}

function saveState() {
  const payload = {
    form: {
      pumpType: elements.pumpType.value,
      regulationMode: elements.regulationMode.value,
      speed: elements.speed.value,
      displacement: elements.displacement.value,
      pressure: elements.pressure.value,
      leakage: elements.leakage.value,
      mechanicalLoss: elements.mechanicalLoss.value,
      regulationValue: elements.regulationValue.value
    },
    report: {
      studentName: elements.studentName.value,
      studentGroup: elements.studentGroup.value,
      teacherName: elements.teacherName.value,
      reportDate: elements.reportDate.value
    },
    journal: state.journal
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function applyTodayToDateField() {
  if (!elements.reportDate.value) {
    const today = new Date();
    elements.reportDate.value = today.toISOString().slice(0, 10);
  }
}

function applyPumpDefaults() {
  const pump = currentPump();
  elements.speed.value = pump.defaults.speed;
  elements.displacement.value = pump.defaults.displacement;
  elements.pressure.value = pump.defaults.pressure;
  elements.leakage.value = pump.defaults.leakage;
  elements.mechanicalLoss.value = pump.defaults.mechanicalLoss;
}

function syncRegulationOptions(preserveSavedValue = false) {
  const pump = currentPump();
  const previous = elements.regulationMode.value;

  elements.regulationMode.innerHTML = pump.regulationModes
    .map((modeKey) => {
      const regulation = regulationProfiles[modeKey];
      return `<option value="${regulation.key}">${regulation.name}</option>`;
    })
    .join("");

  const saved = safeJsonParse(localStorage.getItem(STORAGE_KEY));
  const savedRegulation = saved?.form?.regulationMode;
  const nextValue =
    preserveSavedValue && pump.regulationModes.includes(savedRegulation)
      ? savedRegulation
      : pump.regulationModes.includes(previous)
        ? previous
        : pump.regulationModes[0];

  elements.regulationMode.value = nextValue;
  syncRegulationSlider(preserveSavedValue);
}

function syncRegulationSlider(preserveSavedValue = false) {
  const regulation = currentRegulation();
  const saved = safeJsonParse(localStorage.getItem(STORAGE_KEY));
  const savedRegulationValue = Number(saved?.form?.regulationValue);

  elements.regulationLabel.textContent = regulation.label;
  elements.regulationValue.min = regulation.min;
  elements.regulationValue.max = regulation.max;
  elements.regulationValue.step = regulation.step;

  if (
    preserveSavedValue &&
    Number.isFinite(savedRegulationValue) &&
    savedRegulationValue >= regulation.min &&
    savedRegulationValue <= regulation.max
  ) {
    elements.regulationValue.value = savedRegulationValue;
  } else {
    elements.regulationValue.value = regulation.defaultValue;
  }
}

function currentPump() {
  return pumpProfiles[elements.pumpType.value];
}

function currentRegulation() {
  return regulationProfiles[elements.regulationMode.value];
}

function readCurrentInputs() {
  return {
    pump: currentPump(),
    regulation: currentRegulation(),
    speed: toNumber(elements.speed.value),
    displacement: toNumber(elements.displacement.value),
    pressure: toNumber(elements.pressure.value),
    leakage: toNumber(elements.leakage.value),
    mechanicalLoss: toNumber(elements.mechanicalLoss.value),
    regulationValue: toNumber(elements.regulationValue.value)
  };
}

function computeExperiment(inputs) {
  const {
    pump,
    regulation,
    speed,
    displacement,
    pressure,
    leakage,
    mechanicalLoss,
    regulationValue
  } = inputs;

  let speedFactor = 1;
  let displacementFactor = 1;
  let usefulFlowFactor = 1;
  let mechanismEffectText = regulation.summary;

  if (regulation.key === "bypass") {
    usefulFlowFactor = clamp(1 - regulationValue / 100, 0.35, 1);
    mechanismEffectText =
      "Відкриття перепуску повертає частину потоку назад, тому корисна подача споживачеві зменшується, а нагрів збільшується.";
  }

  if (regulation.key === "speed") {
    speedFactor = regulationValue / 100;
    mechanismEffectText =
      "Зміна частоти обертання впливає на подачу майже лінійно й майже не створює додаткової рециркуляції.";
  }

  if (regulation.key === "stroke") {
    displacementFactor = regulationValue / 100;
    mechanismEffectText =
      "Зміна ходу плунжера зменшує робочий об'єм за цикл, тому подача знижується майже пропорційно.";
  }

  if (regulation.key === "swash") {
    displacementFactor = regulationValue / 100;
    mechanismEffectText =
      "Кут похилої шайби задає довжину робочого ходу поршнів, а отже й ефективний робочий об'єм насоса.";
  }

  if (regulation.key === "pressureComp") {
    if (pressure > regulationValue) {
      const reductionFactor = clamp(regulationValue / pressure, 0.28, 1);
      displacementFactor = reductionFactor;
      mechanismEffectText =
        "Компенсатор спрацював: після досягнення заданого тиску він зменшує подачу, автоматично знижуючи робочий об'єм.";
    } else {
      mechanismEffectText =
        "Тиск ще не досяг уставки компенсатора, тому насос працює майже на повній подачі.";
    }
  }

  const effectiveSpeed = speed * speedFactor;
  const theoreticalFlow = (displacement * effectiveSpeed * displacementFactor) / 1000;

  let volEff =
    pump.baseVolEff -
    pump.pressureLeakCoeff * pressure -
    leakage / 100 -
    Math.max(displacementFactor - 1, 0) * 0.02;
  volEff = clamp(volEff, pump.minVolEff, 0.98);

  let mechEff =
    pump.baseMechEff -
    pump.mechPressureCoeff * pressure -
    mechanicalLoss / 100 -
    Math.max(speedFactor - 1, 0) * 0.015;
  mechEff = clamp(mechEff, 0.72, 0.97);

  const generatedFlow = theoreticalFlow * volEff;
  const actualFlow = generatedFlow * usefulFlowFactor;
  const bypassFlow = Math.max(generatedFlow - actualFlow, 0);
  const hydraulicPower = (pressure * actualFlow) / 60;
  const shaftHydraulicEquivalent = (pressure * generatedFlow) / 60;
  const drivePower = shaftHydraulicEquivalent / mechEff;
  const totalEfficiency = volEff * mechEff * usefulFlowFactor;
  const heatLoss = Math.max(drivePower - hydraulicPower, 0);
  const pulsation =
    pump.pulsationBase +
    (pump.key === "plunger" ? 0.22 : 0.1) * pressure +
    (regulation.key === "bypass" ? 4 : 0);
  const safetyMargin = pump.maxPressure - pressure;

  return {
    pumpKey: pump.key,
    pumpName: pump.name,
    regulationKey: regulation.key,
    regulationName: regulation.name,
    speed,
    effectiveSpeed,
    displacement,
    pressure,
    leakage,
    mechanicalLoss,
    regulationValue,
    displacementFactor,
    theoreticalFlow,
    generatedFlow,
    actualFlow,
    bypassFlow,
    hydraulicPower,
    drivePower,
    volEff,
    mechEff,
    totalEfficiency,
    heatLoss,
    pulsation,
    safetyMargin,
    modeSummary: mechanismEffectText
  };
}

function updateSimulation() {
  const experiment = computeExperiment(readCurrentInputs());
  renderCurrentMode(experiment);
  renderTheory(experiment);
  renderInsights();
  drawTrendChart(experiment);
  updateReportStatus();
  saveState();
}

function renderCurrentMode(experiment) {
  const regulation = currentRegulation();

  elements.regulationValueDisplay.textContent = formatRegulationValue(
    regulation,
    experiment.regulationValue
  );
  elements.modeSummary.textContent =
    `${experiment.pumpName} · ${regulation.name}. ${experiment.modeSummary}`;
  elements.metricTheoreticalFlow.textContent = `${formatNumber(
    experiment.theoreticalFlow,
    2
  )} л/хв`;
  elements.metricActualFlow.textContent = `${formatNumber(experiment.actualFlow, 2)} л/хв`;
  elements.metricEfficiency.textContent = `${formatPercent(experiment.totalEfficiency)}`;
  elements.metricDrivePower.textContent = `${formatNumber(experiment.drivePower, 2)} кВт`;
  elements.mechanismNarrative.textContent =
    `${regulation.summary} Поточні розрахунки показують гідравлічну потужність ${formatNumber(
      experiment.hydraulicPower,
      2
    )} кВт і теплові втрати ${formatNumber(experiment.heatLoss, 2)} кВт.`;
  elements.warningBox.innerHTML = buildWarningMarkup(experiment);
  elements.mechanismDiagram.innerHTML = buildDiagram(experiment);
}

function renderTheory(experiment) {
  const pump = currentPump();
  elements.pumpTheory.innerHTML = `
    <p><strong>Характеристика:</strong> ${pump.description}</p>
    <p><strong>Будова:</strong> ${pump.structure}</p>
    <p><strong>Регулювання:</strong> ${currentRegulation().summary}</p>
    <p><strong>Практичне застосування:</strong> ${pump.bestUse}</p>
    <p><strong>Зауваження до моделі:</strong> ${pump.formulasNote}</p>
    <p><strong>Поточний висновок:</strong> при тиску ${formatNumber(
      experiment.pressure,
      1
    )} МПа дійсна подача становить ${formatNumber(
      experiment.actualFlow,
      2
    )} л/хв, а загальний ККД дорівнює ${formatPercent(experiment.totalEfficiency)}.</p>
  `;
}

function buildWarningMarkup(experiment) {
  const warnings = [];

  if (experiment.pressure > currentPump().maxPressure) {
    warnings.push(
      `Тиск ${formatNumber(experiment.pressure, 1)} МПа перевищує рекомендовану межу для цього насоса.`
    );
  }

  if (experiment.totalEfficiency < 0.7) {
    warnings.push(
      "Загальний ККД низький, тому режим варто вважати енергетично несприятливим."
    );
  }

  if (experiment.regulationKey === "bypass" && experiment.bypassFlow > 0.2 * experiment.generatedFlow) {
    warnings.push(
      "Перепуск значної частини потоку підвищує нагрів рідини та не є найекономічнішим способом регулювання."
    );
  }

  if (experiment.safetyMargin < 2) {
    warnings.push("Запас до граничного тиску малий, тож режим близький до межі допустимого.");
  }

  if (!warnings.length) {
    warnings.push(
      `Режим виглядає коректним: пульсація близько ${formatNumber(
        experiment.pulsation,
        1
      )}% і запас за тиском ${formatNumber(Math.max(experiment.safetyMargin, 0), 1)} МПа.`
    );
  }

  return warnings.map((line) => `<p>${line}</p>`).join("");
}

function addCurrentExperimentToJournal() {
  const experiment = computeExperiment(readCurrentInputs());
  state.journal.push(createJournalEntry(experiment));
  renderJournal();
  updateSimulation();
}

function addSeriesToJournal() {
  const base = readCurrentInputs();
  const regulation = base.regulation;

  const pressureSteps = makeSeries(base.pressure * 0.45, base.pressure * 1.25, 5).map((value) =>
    clamp(value, 0.3, base.pump.maxPressure)
  );

  pressureSteps.forEach((pressure, index) => {
    const scenario = {
      ...base,
      pressure,
      speed:
        regulation.key === "speed"
          ? base.speed * (0.86 + index * 0.08)
          : base.speed
    };

    if (regulation.key === "stroke" || regulation.key === "swash") {
      scenario.regulationValue = clamp(
        base.regulationValue - 16 + index * 8,
        regulation.min,
        regulation.max
      );
    }

    if (regulation.key === "bypass") {
      scenario.regulationValue = clamp(
        base.regulationValue - 10 + index * 6,
        regulation.min,
        regulation.max
      );
    }

    if (regulation.key === "pressureComp") {
      scenario.regulationValue = clamp(
        base.regulationValue - 3 + index * 1.5,
        regulation.min,
        regulation.max
      );
    }

    const experiment = computeExperiment(scenario);
    state.journal.push(createJournalEntry(experiment));
  });

  renderJournal();
  updateSimulation();
}

function removeLastExperiment() {
  state.journal.pop();
  renderJournal();
  updateSimulation();
}

function clearJournal() {
  state.journal = [];
  renderJournal();
  updateSimulation();
}

function resetCurrentMode() {
  applyPumpDefaults();
  syncRegulationSlider();
  updateSimulation();
}

function createJournalEntry(experiment) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    pumpName: experiment.pumpName,
    regulationName: experiment.regulationName,
    speed: experiment.effectiveSpeed,
    pressure: experiment.pressure,
    theoreticalFlow: experiment.theoreticalFlow,
    actualFlow: experiment.actualFlow,
    totalEfficiency: experiment.totalEfficiency,
    drivePower: experiment.drivePower,
    heatLoss: experiment.heatLoss,
    regulationValue: experiment.regulationValue,
    pumpKey: experiment.pumpKey,
    regulationKey: experiment.regulationKey
  };
}

function renderJournal() {
  if (!state.journal.length) {
    elements.journalBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="8">Журнал поки порожній. Додайте поточний режим або сформуйте серію.</td>
      </tr>
    `;
    saveState();
    return;
  }

  elements.journalBody.innerHTML = state.journal
    .map((entry, index) => {
      return `
        <tr>
          <td><strong>${index + 1}</strong></td>
          <td>${entry.pumpName}</td>
          <td>${entry.regulationName}</td>
          <td>${formatNumber(entry.speed, 0)}</td>
          <td>${formatNumber(entry.pressure, 1)}</td>
          <td>${formatNumber(entry.actualFlow, 2)}</td>
          <td>${formatPercent(entry.totalEfficiency)}</td>
          <td>${formatNumber(entry.drivePower, 2)}</td>
        </tr>
      `;
    })
    .join("");

  saveState();
}

function renderInsights() {
  const insights = generateInsights();
  elements.insightsList.innerHTML = insights.map((line) => `<li>${line}</li>`).join("");
}

function generateInsights() {
  const current = computeExperiment(readCurrentInputs());
  const list = [];

  if (state.journal.length < 2) {
    list.push(
      `Поточний режим дає дійсну подачу ${formatNumber(
        current.actualFlow,
        2
      )} л/хв при загальному ККД ${formatPercent(current.totalEfficiency)}.`
    );
    list.push(
      `${current.regulationName} у цьому режимі ${
        current.regulationKey === "bypass"
          ? "зменшує корисну подачу через рециркуляцію потоку."
          : "впливає на подачу без значного перепуску рідини."
      }`
    );
    list.push(
      `Для більш повної оцінки характеристики додайте серію вимірювань при різних тисках або налаштуваннях регулювання.`
    );
    return list;
  }

  const bestEfficiency = [...state.journal].sort(
    (a, b) => b.totalEfficiency - a.totalEfficiency
  )[0];
  const maxFlow = [...state.journal].sort((a, b) => b.actualFlow - a.actualFlow)[0];
  const pressureCorrelation = correlation(
    state.journal.map((entry) => entry.pressure),
    state.journal.map((entry) => entry.actualFlow)
  );
  const speedCorrelation = correlation(
    state.journal.map((entry) => entry.speed),
    state.journal.map((entry) => entry.actualFlow)
  );

  list.push(
    `Найвищий ККД у журналі: ${formatPercent(bestEfficiency.totalEfficiency)} при тиску ${formatNumber(
      bestEfficiency.pressure,
      1
    )} МПа.`
  );
  list.push(
    `Максимальна дійсна подача: ${formatNumber(maxFlow.actualFlow, 2)} л/хв у режимі "${maxFlow.regulationName}".`
  );

  if (pressureCorrelation < -0.25) {
    list.push(
      "Журнал показує зменшення корисної подачі зі зростанням тиску, що відповідає збільшенню внутрішніх витоків у насосі."
    );
  } else if (pressureCorrelation > 0.25) {
    list.push(
      "У вибраній серії подача зростала разом з тиском, що вказує на одночасну зміну ще одного параметра, наприклад частоти або механізму регулювання."
    );
  } else {
    list.push(
      "Залежність між тиском і подачею у журналі помірна, тому на результат істотно впливає спосіб регулювання."
    );
  }

  if (speedCorrelation > 0.55) {
    list.push(
      "Зростання частоти обертання супроводжується збільшенням подачі майже пропорційно, що узгоджується з теорією об'ємних насосів."
    );
  } else if (current.regulationKey === "bypass") {
    list.push(
      "Перепускний спосіб регулювання зручний для демонстрації, але поступається частотному та об'ємному регулюванню за енергоефективністю."
    );
  } else {
    list.push(
      "Вибраний механізм регулювання дозволяє змінювати подачу без різкого зростання втрат на рециркуляцію."
    );
  }

  return list.slice(0, 4);
}

function drawTrendChart(currentExperiment) {
  const canvas = elements.trendCanvas;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(Math.floor(rect.width || 960), 320);
  const height = Math.max(Math.floor(rect.height || 360), 240);
  const dpr = window.devicePixelRatio || 1;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const plot = buildPlotDataset(currentExperiment || computeExperiment(readCurrentInputs()));
  drawChartFrame(ctx, width, height, plot);
}

function buildPlotDataset(currentExperiment) {
  const mode = elements.plotMode.value;
  const source =
    state.journal.length > 0
      ? state.journal.map((entry) => ({
          x:
            mode === "flowSpeed"
              ? entry.speed
              : entry.pressure,
          y:
            mode === "flowPressure"
              ? entry.actualFlow
              : mode === "flowSpeed"
                ? entry.actualFlow
                : mode === "efficiencyPressure"
                  ? entry.totalEfficiency * 100
                  : entry.drivePower,
          label: `${entry.pumpName}, ${entry.regulationName}`
        }))
      : [
          {
            x: mode === "flowSpeed" ? currentExperiment.effectiveSpeed : currentExperiment.pressure,
            y:
              mode === "flowPressure"
                ? currentExperiment.actualFlow
                : mode === "flowSpeed"
                  ? currentExperiment.actualFlow
                  : mode === "efficiencyPressure"
                    ? currentExperiment.totalEfficiency * 100
                    : currentExperiment.drivePower,
            label: "Поточний режим"
          }
        ];

  const sortedPoints = [...source].sort((a, b) => a.x - b.x);
  const labels = {
    flowPressure: {
      title: "Дійсна подача залежно від тиску",
      x: "Тиск, МПа",
      y: "Подача, л/хв"
    },
    flowSpeed: {
      title: "Дійсна подача залежно від частоти",
      x: "Частота, об/хв",
      y: "Подача, л/хв"
    },
    efficiencyPressure: {
      title: "Загальний ККД залежно від тиску",
      x: "Тиск, МПа",
      y: "ККД, %"
    },
    powerPressure: {
      title: "Потужність приводу залежно від тиску",
      x: "Тиск, МПа",
      y: "Потужність, кВт"
    }
  };

  return {
    points: sortedPoints,
    ...labels[mode]
  };
}

function drawChartFrame(ctx, width, height, plot) {
  const padding = { left: 68, right: 24, top: 42, bottom: 56 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const xs = plot.points.map((point) => point.x);
  const ys = plot.points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const xRange = maxX - minX || 1;
  const yRange = maxY - minY || 1;
  const identicalX = maxX === minX;
  const identicalY = maxY === minY;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#21302c";
  ctx.font = "600 16px Aptos, Trebuchet MS, sans-serif";
  ctx.fillText(plot.title, padding.left, 24);

  ctx.strokeStyle = "rgba(50, 73, 66, 0.16)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i += 1) {
    const y = padding.top + (chartHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.lineTo(width - padding.right, height - padding.bottom);
  ctx.strokeStyle = "rgba(33, 48, 44, 0.36)";
  ctx.stroke();

  const points = plot.points.map((point) => {
    return {
      px: identicalX
        ? padding.left + chartWidth / 2
        : padding.left + ((point.x - minX) / xRange) * chartWidth,
      py: identicalY
        ? padding.top + chartHeight / 2
        : height - padding.bottom - ((point.y - minY) / yRange) * chartHeight,
      data: point
    };
  });

  if (points.length === 1) {
    points[0].px = padding.left + chartWidth / 2;
  }

  ctx.strokeStyle = "#197278";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.px, point.py);
    } else {
      ctx.lineTo(point.px, point.py);
    }
  });
  ctx.stroke();

  ctx.fillStyle = "#c96b31";
  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.px, point.py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#526762";
  ctx.font = "12px Aptos, Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  for (let i = 0; i <= 4; i += 1) {
    const xValue = minX + (xRange / 4) * i;
    const x = padding.left + (chartWidth / 4) * i;
    ctx.fillText(formatNumber(xValue, modeNeedsIntegerXAxis(plot.title) ? 0 : 1), x, height - 28);
  }

  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i += 1) {
    const yValue = minY + (yRange / 4) * (4 - i);
    const y = padding.top + (chartHeight / 4) * i + 4;
    ctx.fillText(formatNumber(yValue, yRange > 12 ? 0 : 1), padding.left - 10, y);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#21302c";
  ctx.fillText(plot.x, padding.left + chartWidth / 2, height - 10);

  ctx.save();
  ctx.translate(16, padding.top + chartHeight / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(plot.y, 0, 0);
  ctx.restore();
}

function modeNeedsIntegerXAxis(title) {
  return title.includes("частоти");
}

function updateReportStatus() {
  const canGenerate = state.journal.length > 0;
  elements.previewPdfButton.disabled = !canGenerate;
  elements.downloadPdfButton.disabled = !canGenerate;

  if (!canGenerate) {
    elements.reportStatus.textContent =
      "Для генерації PDF додайте хоча б один запис до журналу.";
    elements.reportStatus.className = "report-status status-warn";
    return;
  }

  elements.reportStatus.textContent = `У журналі ${state.journal.length} запис(ів). PDF буде зібрано з автоматичними висновками та графіком.`;
  elements.reportStatus.className = "report-status status-ok";
}

async function handlePdfRequest(mode) {
  if (!state.journal.length) {
    updateReportStatus();
    return;
  }

  const report = await buildReportPages();
  const pdfBlob = buildPdfFromPages(report.pages);
  recycleReportUrl();
  state.reportUrl = URL.createObjectURL(pdfBlob);

  if (mode === "preview") {
    window.open(state.reportUrl, "_blank", "noopener");
  } else {
    const link = document.createElement("a");
    link.href = state.reportUrl;
    link.download = `lab3_pump_report_${elements.reportDate.value || todayStamp()}.pdf`;
    link.click();
  }

  elements.reportStatus.textContent = `PDF сформовано: ${report.pages.length} стор. Оновлено ${new Date().toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit"
  })}.`;
  elements.reportStatus.className = "report-status status-ok";
}

async function buildReportPages() {
  const currentExperiment = computeExperiment(readCurrentInputs());
  const chartCanvas = createChartSnapshotCanvas();
  const pages = [];
  const pageOne = createReportCanvas();
  const ctx = pageOne.getContext("2d");

  paintReportBackground(ctx, pageOne.width, pageOne.height);
  drawReportTitle(ctx);
  drawStudentBlock(ctx);
  drawSummaryBlock(ctx, currentExperiment);
  drawConclusionsBlock(ctx);
  drawChartBlock(ctx, chartCanvas);
  pages.push(pageOne);

  const rowsPerPage = 12;
  for (let start = 0; start < state.journal.length; start += rowsPerPage) {
    const page = createReportCanvas();
    const pageCtx = page.getContext("2d");
    paintReportBackground(pageCtx, page.width, page.height);
    drawJournalPage(pageCtx, start, rowsPerPage, start / rowsPerPage + 2);
    pages.push(page);
  }

  return { pages };
}

function createReportCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = Math.round(canvas.width * REPORT_PAGE_RATIO);
  return canvas;
}

function createChartSnapshotCanvas() {
  const original = elements.trendCanvas;
  const canvas = document.createElement("canvas");
  canvas.width = original.width;
  canvas.height = original.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(original, 0, 0);
  return canvas;
}

function paintReportBackground(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#fffefb");
  gradient.addColorStop(0.55, "#f8fbf6");
  gradient.addColorStop(1, "#fef8f2");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(25, 114, 120, 0.08)";
  ctx.fillRect(56, 56, width - 112, 12);
  ctx.fillStyle = "rgba(201, 107, 49, 0.14)";
  ctx.fillRect(56, 76, width * 0.32, 9);
}

function drawReportTitle(ctx) {
  ctx.fillStyle = "#21302c";
  ctx.font = "700 42px Aptos, Trebuchet MS, sans-serif";
  ctx.fillText("Звіт до лабораторного заняття 3", 72, 140);

  ctx.font = "600 24px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#197278";
  ctx.fillText("Вивчення загальних характеристик об'ємних насосів", 72, 188);
  ctx.fillText("та будови механізмів регулювання насосів", 72, 222);

  ctx.font = "20px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#526762";
  drawWrappedParagraph(
    ctx,
    "Мета роботи: дослідити вплив типу насоса, тиску і способу регулювання на подачу, ККД та потужність.",
    72,
    270,
    1040,
    28
  );
}

function drawStudentBlock(ctx) {
  const blockY = 320;
  ctx.fillStyle = "rgba(255, 255, 255, 0.84)";
  roundRect(ctx, 72, blockY, 1096, 176, 8, true, false);
  ctx.strokeStyle = "rgba(50, 73, 66, 0.14)";
  ctx.stroke();

  ctx.font = "600 22px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";
  ctx.fillText("Виконавець", 96, blockY + 42);
  ctx.fillText("Група", 96, blockY + 92);
  ctx.fillText("Викладач", 96, blockY + 142);
  ctx.fillText("Дата", 760, blockY + 42);

  ctx.font = "22px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#526762";
  ctx.fillText(valueOrDash(elements.studentName.value), 256, blockY + 42);
  ctx.fillText(valueOrDash(elements.studentGroup.value), 256, blockY + 92);
  ctx.fillText(valueOrDash(elements.teacherName.value), 256, blockY + 142);
  ctx.fillText(formatDateForReport(elements.reportDate.value), 860, blockY + 42);
}

function drawSummaryBlock(ctx, experiment) {
  const y = 540;
  const pump = currentPump();
  const insightLines = generateInsights();

  ctx.font = "700 28px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";
  ctx.fillText("Коротка характеристика стенда", 72, y);

  ctx.font = "20px Aptos, Trebuchet MS, sans-serif";
  const paragraphs = [
    `${pump.name}. ${pump.description}`,
    `Обраний механізм регулювання: ${currentRegulation().name}. ${currentRegulation().summary}`,
    `Поточний режим: n = ${formatNumber(experiment.effectiveSpeed, 0)} об/хв, p = ${formatNumber(
      experiment.pressure,
      1
    )} МПа, Qд = ${formatNumber(experiment.actualFlow, 2)} л/хв, η = ${formatPercent(
      experiment.totalEfficiency
    )}, N = ${formatNumber(experiment.drivePower, 2)} кВт.`
  ];

  let cursorY = y + 42;
  paragraphs.forEach((paragraph) => {
    cursorY = drawWrappedParagraph(ctx, paragraph, 72, cursorY, 1096, 30);
  });

  const cardTop = cursorY + 24;
  const cards = [
    ["Теоретична подача", `${formatNumber(experiment.theoreticalFlow, 2)} л/хв`],
    ["Дійсна подача", `${formatNumber(experiment.actualFlow, 2)} л/хв`],
    ["Об'ємний ККД", formatPercent(experiment.volEff)],
    ["Мех. ККД", formatPercent(experiment.mechEff)]
  ];

  cards.forEach((card, index) => {
    const x = 72 + index * 274;
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    roundRect(ctx, x, cardTop, 248, 112, 8, true, false);
    ctx.strokeStyle = "rgba(25, 114, 120, 0.14)";
    ctx.stroke();

    ctx.font = "600 18px Aptos, Trebuchet MS, sans-serif";
    ctx.fillStyle = "#526762";
    ctx.fillText(card[0], x + 18, cardTop + 34);
    ctx.font = "700 24px Aptos, Trebuchet MS, sans-serif";
    ctx.fillStyle = "#21302c";
    ctx.fillText(card[1], x + 18, cardTop + 76);
  });

  ctx.font = "700 24px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";
  ctx.fillText("Підсумкові спостереження", 72, cardTop + 164);

  ctx.font = "20px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#526762";
  let insightY = cardTop + 206;
  insightLines.forEach((line, index) => {
    insightY = drawWrappedParagraph(ctx, `${index + 1}. ${line}`, 88, insightY, 1050, 28);
  });
}

function drawConclusionsBlock(ctx) {
  ctx.font = "700 24px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";
  ctx.fillText("Розрахункові співвідношення", 72, 1210);

  const rows = [
    "Qт = q · n · k / 1000",
    "Qд = Qг · ηv",
    "Nг = p · Qд / 60",
    "η = ηv · ηм"
  ];

  ctx.font = "22px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#197278";
  rows.forEach((row, index) => {
    ctx.fillText(row, 92, 1260 + index * 40);
  });
}

function drawChartBlock(ctx, chartCanvas) {
  ctx.font = "700 24px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";
  ctx.fillText("Графічна інтерпретація", 72, 1434);

  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  roundRect(ctx, 72, 1460, 1096, 250, 8, true, false);
  ctx.strokeStyle = "rgba(50, 73, 66, 0.12)";
  ctx.stroke();

  ctx.drawImage(chartCanvas, 96, 1480, 1048, 210);
}

function drawJournalPage(ctx, startIndex, rowsPerPage, pageNumber) {
  ctx.fillStyle = "#21302c";
  ctx.font = "700 36px Aptos, Trebuchet MS, sans-serif";
  ctx.fillText(`Журнал дослідів - сторінка ${pageNumber}`, 72, 120);

  ctx.font = "20px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#526762";
  ctx.fillText(
    `Усього записів: ${state.journal.length}. Нижче наведено результати розрахунків для кожного режиму.`,
    72,
    160
  );

  const columns = [
    { key: "index", label: "#", width: 56 },
    { key: "pumpName", label: "Насос", width: 196 },
    { key: "regulationName", label: "Регулювання", width: 226 },
    { key: "speed", label: "n, об/хв", width: 120 },
    { key: "pressure", label: "p, МПа", width: 110 },
    { key: "actualFlow", label: "Qд, л/хв", width: 132 },
    { key: "totalEfficiency", label: "η, %", width: 108 },
    { key: "drivePower", label: "N, кВт", width: 118 }
  ];

  const tableX = 72;
  const tableY = 220;
  const rowHeight = 74;

  ctx.fillStyle = "rgba(25, 114, 120, 0.14)";
  roundRect(ctx, tableX, tableY, 1096, rowHeight, 8, true, false);

  ctx.font = "600 18px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#21302c";

  let xCursor = tableX + 14;
  columns.forEach((column) => {
    ctx.fillText(column.label, xCursor, tableY + 44);
    xCursor += column.width;
  });

  const slice = state.journal.slice(startIndex, startIndex + rowsPerPage);
  slice.forEach((entry, rowIndex) => {
    const y = tableY + rowHeight + rowIndex * rowHeight;
    ctx.fillStyle = rowIndex % 2 === 0 ? "rgba(255, 255, 255, 0.86)" : "rgba(246, 250, 248, 0.82)";
    roundRect(ctx, tableX, y, 1096, rowHeight - 8, 8, true, false);

    ctx.fillStyle = "#21302c";
    ctx.font = "18px Aptos, Trebuchet MS, sans-serif";

    const values = [
      `${startIndex + rowIndex + 1}`,
      entry.pumpName,
      entry.regulationName,
      formatNumber(entry.speed, 0),
      formatNumber(entry.pressure, 1),
      formatNumber(entry.actualFlow, 2),
      formatPercent(entry.totalEfficiency),
      formatNumber(entry.drivePower, 2)
    ];

    let cellX = tableX + 14;
    values.forEach((value, cellIndex) => {
      drawWrappedCell(ctx, value, cellX, y + 27, columns[cellIndex].width - 18, 22);
      cellX += columns[cellIndex].width;
    });
  });

  ctx.font = "18px Aptos, Trebuchet MS, sans-serif";
  ctx.fillStyle = "#526762";
  ctx.fillText(
    "Примітка: подача і потужність є розрахунковими величинами для віртуального стенда.",
    72,
    1720
  );
}

function buildPdfFromPages(pages) {
  const images = pages.map((page) => {
    const dataUrl = page.toDataURL("image/jpeg", 0.92);
    return {
      bytes: dataUrlToBytes(dataUrl),
      width: page.width,
      height: page.height
    };
  });

  return buildPdfFromImages(images);
}

function buildPdfFromImages(images) {
  const encoder = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const objectOffsets = [];
  const pageIds = [];
  const imageIds = [];
  const contentIds = [];
  let nextId = 3;

  images.forEach(() => {
    pageIds.push(nextId);
    imageIds.push(nextId + 1);
    contentIds.push(nextId + 2);
    nextId += 3;
  });

  const write = (value) => {
    const bytes = typeof value === "string" ? encoder.encode(value) : value;
    chunks.push(bytes);
    offset += bytes.length;
  };

  const beginObject = (id) => {
    objectOffsets[id] = offset;
    write(`${id} 0 obj\n`);
  };

  const endObject = () => {
    write("endobj\n");
  };

  write("%PDF-1.4\n");

  beginObject(1);
  write("<< /Type /Catalog /Pages 2 0 R >>\n");
  endObject();

  beginObject(2);
  write(`<< /Type /Pages /Count ${images.length} /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] >>\n`);
  endObject();

  images.forEach((image, index) => {
    const imageId = imageIds[index];
    const contentId = contentIds[index];
    const pageId = pageIds[index];

    beginObject(imageId);
    write(
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`
    );
    write(image.bytes);
    write("\nendstream\n");
    endObject();

    const content = encoder.encode(
      `q\n${formatPdfNumber(PDF_PAGE_WIDTH, 2)} 0 0 ${formatPdfNumber(
        PDF_PAGE_HEIGHT,
        2
      )} 0 0 cm\n/Im${index + 1} Do\nQ\n`
    );

    beginObject(contentId);
    write(`<< /Length ${content.length} >>\nstream\n`);
    write(content);
    write("\nendstream\n");
    endObject();

    beginObject(pageId);
    write(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${formatPdfNumber(
        PDF_PAGE_WIDTH,
        2
      )} ${formatPdfNumber(
        PDF_PAGE_HEIGHT,
        2
      )}] /Resources << /XObject << /Im${index + 1} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\n`
    );
    endObject();
  });

  const xrefStart = offset;
  write(`xref\n0 ${nextId}\n`);
  write("0000000000 65535 f \n");

  for (let id = 1; id < nextId; id += 1) {
    write(`${String(objectOffsets[id]).padStart(10, "0")} 00000 n \n`);
  }

  write(`trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);
  return new Blob(chunks, { type: "application/pdf" });
}

function recycleReportUrl() {
  if (state.reportUrl) {
    URL.revokeObjectURL(state.reportUrl);
    state.reportUrl = null;
  }
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function drawWrappedParagraph(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapText(ctx, text, maxWidth);
  lines.forEach((line) => {
    ctx.fillText(line, x, y);
    y += lineHeight;
  });
  return y + 4;
}

function drawWrappedCell(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapText(ctx, text, maxWidth).slice(0, 2);
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(" ");
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
    }
  });

  if (current) {
    lines.push(current);
  }

  return lines;
}

function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();

  if (fill) {
    ctx.fill();
  }

  if (stroke) {
    ctx.stroke();
  }
}

function buildDiagram(experiment) {
  const pump = pumpProfiles[experiment.pumpKey];
  const regulation = regulationProfiles[experiment.regulationKey];

  if (pump.key === "gear") {
    return buildGearDiagram(regulation);
  }

  if (pump.key === "plunger") {
    return buildPlungerDiagram(regulation);
  }

  return buildAxialDiagram(regulation);
}

function buildGearDiagram(regulation) {
  return `
    <svg viewBox="0 0 620 320" aria-label="Схема шестеренного насоса">
      <rect x="114" y="78" width="362" height="164" rx="26" fill="#ffffff" stroke="#197278" stroke-width="3"/>
      <circle cx="230" cy="160" r="54" fill="#d8ece7" stroke="#197278" stroke-width="3"/>
      <circle cx="360" cy="160" r="54" fill="#d8ece7" stroke="#197278" stroke-width="3"/>
      <circle cx="230" cy="160" r="18" fill="#197278"/>
      <circle cx="360" cy="160" r="18" fill="#197278"/>
      <path d="M54 160 H114" stroke="#c96b31" stroke-width="10" stroke-linecap="round"/>
      <path d="M476 160 H566" stroke="#197278" stroke-width="10" stroke-linecap="round"/>
      <polygon points="566,160 540,146 540,174" fill="#197278"/>
      <polygon points="54,160 80,146 80,174" fill="#c96b31"/>
      <text x="44" y="206" font-size="18" fill="#734329">Всмоктування</text>
      <text x="470" y="206" font-size="18" fill="#13575a">Нагнітання</text>
      <text x="174" y="252" font-size="18" fill="#21302c">Ведуча шестерня</text>
      <text x="314" y="252" font-size="18" fill="#21302c">Ведена шестерня</text>
      ${
        regulation.key === "bypass"
          ? `
            <path d="M438 108 C520 108 536 108 536 156" fill="none" stroke="#c96b31" stroke-width="6"/>
            <path d="M536 156 C536 214 504 214 452 214" fill="none" stroke="#c96b31" stroke-width="6"/>
            <rect x="508" y="132" width="42" height="30" rx="6" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
            <text x="466" y="92" font-size="18" fill="#734329">Перепускний клапан</text>
          `
          : `
            <path d="M162 78 L126 40" stroke="#197278" stroke-width="5"/>
            <circle cx="108" cy="22" r="20" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
            <text x="24" y="24" font-size="18" fill="#734329">Частотний перетворювач</text>
          `
      }
      <text x="188" y="44" font-size="20" font-weight="700" fill="#21302c">Шестеренний насос</text>
    </svg>
  `;
}

function buildPlungerDiagram(regulation) {
  return `
    <svg viewBox="0 0 620 320" aria-label="Схема плунжерного насоса">
      <rect x="118" y="118" width="324" height="94" rx="18" fill="#ffffff" stroke="#197278" stroke-width="3"/>
      <rect x="166" y="134" width="144" height="62" rx="14" fill="#d8ece7" stroke="#197278" stroke-width="3"/>
      <rect x="310" y="138" width="110" height="54" rx="10" fill="#edf6f3" stroke="#197278" stroke-width="3"/>
      <path d="M58 164 H118" stroke="#c96b31" stroke-width="10" stroke-linecap="round"/>
      <path d="M442 164 H550" stroke="#197278" stroke-width="10" stroke-linecap="round"/>
      <polygon points="550,164 524,150 524,178" fill="#197278"/>
      <polygon points="58,164 84,150 84,178" fill="#c96b31"/>
      <circle cx="132" cy="164" r="12" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
      <circle cx="430" cy="164" r="12" fill="#eef9f7" stroke="#197278" stroke-width="3"/>
      <text x="66" y="206" font-size="18" fill="#734329">Вхідний клапан</text>
      <text x="402" y="206" font-size="18" fill="#13575a">Вихідний клапан</text>
      <text x="190" y="240" font-size="18" fill="#21302c">Плунжер</text>
      <text x="326" y="240" font-size="18" fill="#21302c">Циліндр</text>
      ${
        regulation.key === "stroke"
          ? `
            <circle cx="118" cy="74" r="26" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
            <path d="M118 100 V134" stroke="#c96b31" stroke-width="6"/>
            <path d="M92 56 L144 92" stroke="#c96b31" stroke-width="4"/>
            <text x="24" y="36" font-size="18" fill="#734329">Регулятор ходу плунжера</text>
          `
          : `
            <circle cx="504" cy="72" r="28" fill="#eef9f7" stroke="#197278" stroke-width="3"/>
            <path d="M504 100 V136" stroke="#197278" stroke-width="6"/>
            <path d="M488 56 H520" stroke="#197278" stroke-width="4"/>
            <text x="382" y="34" font-size="18" fill="#13575a">Регулювання частоти приводу</text>
          `
      }
      <text x="176" y="42" font-size="20" font-weight="700" fill="#21302c">Плунжерний насос</text>
    </svg>
  `;
}

function buildAxialDiagram(regulation) {
  return `
    <svg viewBox="0 0 620 320" aria-label="Схема аксіально-поршневого насоса">
      <ellipse cx="190" cy="160" rx="72" ry="94" fill="#ffffff" stroke="#197278" stroke-width="3"/>
      <ellipse cx="190" cy="160" rx="34" ry="48" fill="#d8ece7" stroke="#197278" stroke-width="3"/>
      <line x1="232" y1="104" x2="370" y2="74" stroke="#c96b31" stroke-width="8"/>
      <line x1="232" y1="132" x2="370" y2="114" stroke="#c96b31" stroke-width="8"/>
      <line x1="232" y1="160" x2="370" y2="154" stroke="#c96b31" stroke-width="8"/>
      <line x1="232" y1="188" x2="370" y2="194" stroke="#c96b31" stroke-width="8"/>
      <line x1="232" y1="216" x2="370" y2="234" stroke="#c96b31" stroke-width="8"/>
      <rect x="382" y="88" width="106" height="144" rx="18" fill="#eef9f7" stroke="#197278" stroke-width="3" transform="rotate(-12 435 160)"/>
      <path d="M62 160 H108" stroke="#c96b31" stroke-width="10" stroke-linecap="round"/>
      <path d="M492 160 H562" stroke="#197278" stroke-width="10" stroke-linecap="round"/>
      <polygon points="562,160 536,146 536,174" fill="#197278"/>
      <text x="146" y="276" font-size="18" fill="#21302c">Блок циліндрів</text>
      <text x="376" y="266" font-size="18" fill="#21302c">Похила шайба</text>
      ${
        regulation.key === "pressureComp"
          ? `
            <rect x="446" y="56" width="90" height="34" rx="8" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
            <path d="M492 90 V128" stroke="#c96b31" stroke-width="5"/>
            <text x="348" y="40" font-size="18" fill="#734329">Компенсатор тиску</text>
          `
          : regulation.key === "swash"
            ? `
              <circle cx="520" cy="80" r="24" fill="#fff7ef" stroke="#c96b31" stroke-width="3"/>
              <path d="M492 80 H468" stroke="#c96b31" stroke-width="5"/>
              <text x="386" y="40" font-size="18" fill="#734329">Сервопривід шайби</text>
            `
            : `
              <circle cx="520" cy="80" r="24" fill="#eef9f7" stroke="#197278" stroke-width="3"/>
              <path d="M520 104 V134" stroke="#197278" stroke-width="5"/>
              <text x="380" y="40" font-size="18" fill="#13575a">Частотне регулювання</text>
            `
      }
      <text x="126" y="42" font-size="20" font-weight="700" fill="#21302c">Аксіально-поршневий насос</text>
    </svg>
  `;
}

function formatRegulationValue(regulation, value) {
  if (regulation.key === "pressureComp") {
    return `${formatNumber(value, 1)} МПа`;
  }
  return `${formatNumber(value, 0)} %`;
}

function valueOrDash(value) {
  return value && value.trim() ? value.trim() : "-";
}

function formatDateForReport(value) {
  if (!value) {
    return "-";
  }
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

function makeSeries(start, end, steps) {
  if (steps <= 1) {
    return [start];
  }
  const step = (end - start) / (steps - 1);
  return Array.from({ length: steps }, (_, index) => start + step * index);
}

function correlation(xs, ys) {
  if (xs.length !== ys.length || xs.length < 2) {
    return 0;
  }

  const meanX = xs.reduce((sum, value) => sum + value, 0) / xs.length;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / ys.length;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (let i = 0; i < xs.length; i += 1) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }

  if (!denomX || !denomY) {
    return 0;
  }

  return numerator / Math.sqrt(denomX * denomY);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatNumber(value, digits = 2) {
  return new Intl.NumberFormat("uk-UA", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);
}

function formatPdfNumber(value, digits = 2) {
  return Number(value).toFixed(digits);
}

function formatPercent(value) {
  return `${formatNumber(value * 100, 1)} %`;
}

function safeJsonParse(value) {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

init();
