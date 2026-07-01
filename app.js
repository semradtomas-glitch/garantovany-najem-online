const STORAGE_KEY = "garantNajemData.v1";
const ONLINE_MODE = location.protocol === "http:" || location.protocol === "https:";
const API_STATE_URL = "/api/state";
let saveQueue = Promise.resolve();
const SERVICE_TYPES = {
  electricity: "Elektrina",
  water: "Voda",
  heat: "Teplo",
  cleaning: "Uklid domu",
  management: "Sprava domu"
};
const CURRENT_MONTH = new Date().getMonth() + 1;
const PILOT_CHECKLIST = [
  "Zkontrolovat kartu bytu 4460/15: vlastnik, najemnik, najem, kauce, smlouvy.",
  "Zkontrolovat sluzby po polozkach: Semreal, najemnik, konecne vyuctovani.",
  "Overit dokumenty v roli spravce.",
  "Overit dokumenty v roli vlastnika.",
  "Overit dokumenty v roli najemnika.",
  "Nahrat ukazkovy bankovni vypis a sparovat platbu.",
  "Zkontrolovat vyuctovani SVJ 2025 a elektrinu jako otevrenou polozku.",
  "Zapsat minimalne 3 pripominky z realneho pouziti.",
  "Rozhodnout, co patri do MVP a co muze pockat."
];
const PILOT_UNIT_DOCUMENTS = [
  {
    title: "Vyúčtování SVJ 2025 - byt č. 15",
    category: "Vyuctovani",
    access: "owner",
    fileName: "vyuctovani-svj-2025-neumanovi.pdf",
    fileType: "application/pdf",
    size: 316675,
    path: "documents/byt-4460-15/vyuctovani-svj-2025-neumanovi.pdf",
    note: "Vyúčtování SVJ za období 01.10.2025 - 31.12.2025.",
    createdAt: "2026-06-25"
  },
  {
    title: "Nájemní smlouva byt č. 15 - manželé Neumanovi",
    category: "Smlouva",
    access: "owner",
    fileName: "najemni-smlouva-byt-15-neumanovi.pdf",
    fileType: "application/pdf",
    size: 4600000,
    path: "documents/byt-4460-15/najemni-smlouva-byt-15-neumanovi.pdf",
    note: "Smlouva pro složku vlastníka.",
    createdAt: "2026-06-25"
  },
  {
    title: "Předávací protokol - Neuman",
    category: "Predani",
    access: "owner",
    fileName: "predavaci-protokol-neuman.pdf",
    fileType: "application/pdf",
    size: 7600000,
    path: "documents/byt-4460-15/predavaci-protokol-neuman.pdf",
    note: "Předávací dokument pro složku vlastníka.",
    createdAt: "2026-06-25"
  },
  {
    title: "Podnájemní smlouva - pí. Křišťálová",
    category: "Smlouva",
    access: "tenant",
    fileName: "podnajemni-smlouva-kristalova.pdf",
    fileType: "application/pdf",
    size: 11500000,
    path: "documents/byt-4460-15/podnajemni-smlouva-kristalova.pdf",
    note: "Smlouva pro složku nájemníka.",
    createdAt: "2026-06-25"
  },
  {
    title: "Předávací protokol - pí. Křišťálová",
    category: "Predani",
    access: "tenant",
    fileName: "predavaci-protokol-kristalova.pdf",
    fileType: "application/pdf",
    size: 970000,
    path: "documents/byt-4460-15/predavaci-protokol-kristalova.pdf",
    note: "Předávací dokument pro složku nájemníka.",
    createdAt: "2026-06-25"
  },
  {
    title: "Interní karta bytu 4460/15",
    category: "Interni",
    access: "admin",
    fileName: "byt-4460-15.docx",
    fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    size: 13000,
    path: "documents/byt-4460-15/byt-4460-15.docx",
    note: "Interní dokument viditelný pouze správci.",
    createdAt: "2026-06-25"
  }
];

const demoData = {
  units: [
    {
      id: crypto.randomUUID(),
      address: "Žižkov II 4460/15, HB",
      layout: "2+kk",
      owner: "Ing. Petr Neuman, Mgr. Renáta Neumanová",
      tenant: "Markéta Křišťálová",
      ownerRent: 11900,
      tenantRent: 14000,
      services: [
        { id: crypto.randomUUID(), type: "electricity", label: "Elektřina", semrealAdvance: 500, tenantAdvance: 500, amount: 500, actualToDate: 1500, finalSettlement: 1500 },
        { id: crypto.randomUUID(), type: "water", label: "Voda", semrealAdvance: 250, tenantAdvance: 250, amount: 250, actualToDate: 183.03, finalSettlement: 183.03 },
        { id: crypto.randomUUID(), type: "other", label: "El. spol. prostor", semrealAdvance: 150, tenantAdvance: 150, amount: 150, actualToDate: 127.02, finalSettlement: 127.02 },
        { id: crypto.randomUUID(), type: "other", label: "Výtah", semrealAdvance: 150, tenantAdvance: 150, amount: 150, actualToDate: 0, finalSettlement: 0 },
        { id: crypto.randomUUID(), type: "heat", label: "Teplo", semrealAdvance: 1000, tenantAdvance: 1000, amount: 1000, actualToDate: 2348.71, finalSettlement: 2348.71 },
        { id: crypto.randomUUID(), type: "other", label: "Teplá voda", semrealAdvance: 600, tenantAdvance: 0, amount: 0, actualToDate: 724.63, finalSettlement: 724.63 },
        { id: crypto.randomUUID(), type: "cleaning", label: "Úklid", semrealAdvance: 130, tenantAdvance: 130, amount: 130, actualToDate: 0, finalSettlement: 0 },
        { id: crypto.randomUUID(), type: "management", label: "Správní činnost", semrealAdvance: 300, tenantAdvance: 300, amount: 300, actualToDate: 546, finalSettlement: 546 },
        { id: crypto.randomUUID(), type: "other", label: "Odpad", semrealAdvance: 129, tenantAdvance: 129, amount: 129, actualToDate: 489.23, finalSettlement: 489.23 }
      ],
      deposit: 28000,
      ownerContractEnd: "",
      tenantContractEnd: "2026-11-30",
      status: "Obsazeno",
      manager: "Tomas",
      settlementMonths: 3,
      settlementPeriod: "01.10.2025 - 31.12.2025",
      note: "Smlouva s vlastníkem na dobu neurčitou. Vyúčtování SVJ 2025 za období 01.10.2025 - 31.12.2025: přeplatek SVJ 3 708,38 Kč; orientační přeplatek nájemníkovi bez samostatného doúčtování elektřiny 1 908,38 Kč.",
      paid: false,
      documents: makePilotUnitDocuments()
    },
    {
      id: crypto.randomUUID(),
      address: "Praha 3, Lucemburska 12",
      layout: "2+kk",
      owner: "Jana Novakova",
      tenant: "Petr Svoboda",
      ownerRent: 21000,
      tenantRent: 28500,
      services: [
        { id: crypto.randomUUID(), type: "electricity", label: "Elektrina", amount: 1400 },
        { id: crypto.randomUUID(), type: "water", label: "Voda", amount: 700 },
        { id: crypto.randomUUID(), type: "heat", label: "Teplo", amount: 1600 },
        { id: crypto.randomUUID(), type: "cleaning", label: "Uklid domu", amount: 500 }
      ],
      deposit: 57000,
      ownerContractEnd: "2027-05-31",
      tenantContractEnd: "2026-08-31",
      status: "Obsazeno",
      manager: "Tomas",
      note: "Predani probehlo, chybi revize kotle.",
      paid: false,
      documents: [
        { id: crypto.randomUUID(), title: "Fotky z predani", category: "Predani", access: "tenant", fileName: "predani-lucemburska.jpg", fileType: "image/jpeg", size: 980000, note: "Viditelne pro najemnika.", createdAt: "2026-06-01" },
        { id: crypto.randomUUID(), title: "Smlouva s vlastnikem", category: "Smlouva", access: "owner", fileName: "smlouva-vlastnik.pdf", fileType: "application/pdf", size: 420000, note: "Viditelne pro vlastnika.", createdAt: "2026-05-20" }
      ]
    },
    {
      id: crypto.randomUUID(),
      address: "Brno, Veveri 44",
      layout: "1+1",
      owner: "Milan Dvorak",
      tenant: "Eva Kralova",
      ownerRent: 14500,
      tenantRent: 18700,
      services: [
        { id: crypto.randomUUID(), type: "electricity", label: "Elektrina", amount: 1100 },
        { id: crypto.randomUUID(), type: "water", label: "Voda", amount: 600 },
        { id: crypto.randomUUID(), type: "management", label: "Sprava domu", amount: 1400 }
      ],
      deposit: 37400,
      ownerContractEnd: "2026-12-31",
      tenantContractEnd: "2027-01-31",
      status: "Obsazeno",
      manager: "Lucie",
      note: "Stabilni byt, kontrola jednou za pul roku.",
      paid: true,
      documents: [
        { id: crypto.randomUUID(), title: "Evidencni list", category: "Vyuctovani", access: "owner", fileName: "evidencni-list.pdf", fileType: "application/pdf", size: 190000, note: "", createdAt: "2026-04-12" }
      ]
    },
    {
      id: crypto.randomUUID(),
      address: "Plzen, Americka 8",
      layout: "3+1",
      owner: "Karel Cerny",
      tenant: "",
      ownerRent: 24000,
      tenantRent: 0,
      services: [
        { id: crypto.randomUUID(), type: "water", label: "Voda", amount: 900 },
        { id: crypto.randomUUID(), type: "heat", label: "Teplo", amount: 2500 },
        { id: crypto.randomUUID(), type: "cleaning", label: "Uklid domu", amount: 600 },
        { id: crypto.randomUUID(), type: "management", label: "Sprava domu", amount: 1000 }
      ],
      deposit: 0,
      ownerContractEnd: "2028-03-31",
      tenantContractEnd: "",
      status: "Volne",
      manager: "Tomas",
      note: "Po malovani, nutne nafotit a vystavit inzerat.",
      paid: false,
      documents: []
    },
    {
      id: crypto.randomUUID(),
      address: "Ostrava, Porubska 19",
      layout: "2+1",
      owner: "Alena Vesela",
      tenant: "Roman Malik",
      ownerRent: 15500,
      tenantRent: 19600,
      services: [
        { id: crypto.randomUUID(), type: "electricity", label: "Elektrina", amount: 1300 },
        { id: crypto.randomUUID(), type: "water", label: "Voda", amount: 650 },
        { id: crypto.randomUUID(), type: "cleaning", label: "Uklid domu", amount: 450 },
        { id: crypto.randomUUID(), type: "management", label: "Sprava domu", amount: 1200 }
      ],
      deposit: 39200,
      ownerContractEnd: "2026-09-30",
      tenantContractEnd: "2026-07-31",
      status: "Servis",
      manager: "Pavel",
      note: "Nahlasena vlhkost v koupelne, cekame na remeslnika.",
      paid: false,
      documents: [
        { id: crypto.randomUUID(), title: "Fotky koupelny", category: "Fotky", access: "admin", fileName: "vlhkost-koupelna.jpg", fileType: "image/jpeg", size: 730000, note: "Interni servisni podklad.", createdAt: "2026-06-18" }
      ]
    }
  ],
  tasks: [
    { id: crypto.randomUUID(), text: "Poslat vlastnikovi report za cerven", done: false },
    { id: crypto.randomUUID(), text: "Doresit servis koupelny v Ostrave", done: false },
    { id: crypto.randomUUID(), text: "Pripravit predavaci protokol pro Plzen", done: true }
  ],
  pilotChecklist: {},
  pilotFeedback: [
    {
      id: crypto.randomUUID(),
      screen: "Vyuctovani",
      priority: "high",
      text: "Doplnit skutecnou fakturu za elektrinu v byte 4460/15 a prepocitat finalni vyuctovani najemnici.",
      status: "open",
      createdAt: "2026-06-30"
    },
    {
      id: crypto.randomUUID(),
      screen: "Dokumenty",
      priority: "medium",
      text: "Overit, ze vlastnik vidi jen dokumenty Neumanovi a najemnice jen dokumenty Kristalova.",
      status: "open",
      createdAt: "2026-06-30"
    }
  ]
};

let state = loadState();
let activeView = "dashboard";
let statusFilter = "all";
let query = "";
let riskFilter = "all";
let roleView = "admin";

const czk = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 });
const dateFmt = new Intl.DateTimeFormat("cs-CZ", { day: "2-digit", month: "2-digit", year: "numeric" });

const els = {
  pageTitle: document.querySelector("#pageTitle"),
  sidebarMargin: document.querySelector("#sidebarMargin"),
  searchInput: document.querySelector("#searchInput"),
  unitModal: document.querySelector("#unitModal"),
  unitForm: document.querySelector("#unitForm"),
  editUnitModal: document.querySelector("#editUnitModal"),
  editUnitForm: document.querySelector("#editUnitForm"),
  editUnitModalTitle: document.querySelector("#editUnitModalTitle"),
  documentModal: document.querySelector("#documentModal"),
  documentForm: document.querySelector("#documentForm"),
  documentModalTitle: document.querySelector("#documentModalTitle"),
  serviceModal: document.querySelector("#serviceModal"),
  serviceForm: document.querySelector("#serviceForm"),
  serviceModalTitle: document.querySelector("#serviceModalTitle"),
  serviceEditor: document.querySelector("#serviceEditor"),
  roleView: document.querySelector("#roleView"),
  priorityUnits: document.querySelector("#priorityUnits"),
  unitCards: document.querySelector("#unitCards"),
  contractsTable: document.querySelector("#contractsTable"),
  paymentBoard: document.querySelector("#paymentBoard"),
  bankStatementFile: document.querySelector("#bankStatementFile"),
  bankStatementText: document.querySelector("#bankStatementText"),
  bankImportResult: document.querySelector("#bankImportResult"),
  bankMatchList: document.querySelector("#bankMatchList"),
  settlementBoard: document.querySelector("#settlementBoard"),
  taskList: document.querySelector("#taskList"),
  taskForm: document.querySelector("#taskForm"),
  taskInput: document.querySelector("#taskInput"),
  pilotChecklist: document.querySelector("#pilotChecklist"),
  feedbackForm: document.querySelector("#feedbackForm"),
  feedbackList: document.querySelector("#feedbackList"),
  timeline: document.querySelector("#timeline"),
  syncStatus: document.querySelector("#syncStatus")
};

function loadState() {
  let stored = "";
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = "";
  }
  if (!stored) return normalizeState(structuredClone(demoData));
  try {
    return normalizeState(JSON.parse(stored));
  } catch {
    return normalizeState(structuredClone(demoData));
  }
}

function normalizeState(data) {
  data.units = (data.units || []).map((unit) => ({
    ...unit,
    services: normalizeServices(unit),
    documents: String(unit.address || "").includes("Žižkov II 4460")
      ? mergePilotUnitDocuments(unit.documents || [])
      : unit.documents || []
  }));
  if (!data.units.some((unit) => String(unit.address || "").includes("Žižkov II 4460"))) {
    data.units.unshift(structuredClone(demoData.units[0]));
  }
  data.tasks = data.tasks || [];
  data.bankTransactions = (data.bankTransactions || []).map(normalizeTransaction);
  data.pilotChecklist = data.pilotChecklist || {};
  data.pilotFeedback = (data.pilotFeedback || []).map(normalizeFeedback);
  return data;
}

function makePilotUnitDocuments() {
  return PILOT_UNIT_DOCUMENTS.map((documentItem) => ({ id: crypto.randomUUID(), ...documentItem }));
}

function mergePilotUnitDocuments(existingDocuments) {
  const placeholderTitles = new Set(["Nájemní smlouva", "Podnájemní smlouva", "Předávací protokol", "Dohoda o složení rezervační jistiny"]);
  const customDocuments = existingDocuments.filter((documentItem) => documentItem.path || !placeholderTitles.has(documentItem.title));
  const existingKeys = new Set(customDocuments.map((documentItem) => documentItem.path || documentItem.fileName || documentItem.title));
  const missingDocuments = makePilotUnitDocuments().filter((documentItem) => !existingKeys.has(documentItem.path));
  return [...missingDocuments, ...customDocuments];
}

function normalizeServices(unit) {
  if (Array.isArray(unit.services)) {
    return unit.services.map((service) => ({
      id: service.id || crypto.randomUUID(),
      type: service.type || "other",
      label: service.label || SERVICE_TYPES[service.type] || "Jina sluzba",
      semrealAdvance: Number(service.semrealAdvance ?? service.amount ?? 0),
      tenantAdvance: Number(service.tenantAdvance ?? service.amount ?? 0),
      amount: Number(service.tenantAdvance ?? service.amount ?? 0),
      actualToDate: Number(service.actualToDate ?? Math.round(Number(service.semrealAdvance ?? service.amount ?? 0) * CURRENT_MONTH * 0.92)),
      finalSettlement: Number(service.finalSettlement ?? service.actualToDate ?? Math.round(Number(service.semrealAdvance ?? service.amount ?? 0) * 12 * 0.98))
    })).filter((service) => service.semrealAdvance > 0 || service.tenantAdvance > 0 || service.finalSettlement > 0);
  }
  return Number(unit.fees || 0) > 0
    ? [{ id: crypto.randomUUID(), type: "other", label: "Sluzby celkem", semrealAdvance: Number(unit.fees || 0), tenantAdvance: Number(unit.fees || 0), amount: Number(unit.fees || 0), actualToDate: Math.round(Number(unit.fees || 0) * CURRENT_MONTH * 0.92), finalSettlement: Math.round(Number(unit.fees || 0) * 12 * 0.98) }]
    : [];
}

function normalizeTransaction(transaction) {
  return {
    id: transaction.id || crypto.randomUUID(),
    date: transaction.date || "",
    amount: Number(transaction.amount || 0),
    description: transaction.description || "",
    matchedUnitId: transaction.matchedUnitId || "",
    confidence: transaction.confidence || ""
  };
}

function normalizeFeedback(item) {
  return {
    id: item.id || crypto.randomUUID(),
    screen: item.screen || "Jine",
    priority: item.priority || "medium",
    text: item.text || "",
    status: item.status || "open",
    createdAt: item.createdAt || new Date().toISOString().slice(0, 10)
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Local storage can be unavailable in stricter browser modes. Server sync still works online.
  }
  if (ONLINE_MODE) pushStateToServer();
}

function setSyncStatus(text, level = "ok") {
  if (!els.syncStatus) return;
  els.syncStatus.textContent = text;
  els.syncStatus.classList.toggle("warning", level === "warning");
  els.syncStatus.classList.toggle("error", level === "error");
}

async function hydrateStateFromServer() {
  if (!ONLINE_MODE) {
    setSyncStatus("Lokalni rezim", "warning");
    return;
  }

  try {
    setSyncStatus("Nacitam online data...");
    const response = await fetch(API_STATE_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Nepodarilo se nacist online data.");
    const payload = await response.json();
    if (payload.data) {
      state = normalizeState(payload.data);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Online data already loaded; local cache is optional.
      }
      render();
      setSyncStatus("Online ulozeno");
      return;
    }
    saveState();
    setSyncStatus("Online zalozeno");
  } catch (error) {
    setSyncStatus("Offline zaloha", "error");
  }
}

function pushStateToServer() {
  const snapshot = JSON.stringify(state);
  setSyncStatus("Ukladam online...");
  saveQueue = saveQueue
    .catch(() => {})
    .then(async () => {
      const response = await fetch(API_STATE_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: snapshot
      });
      if (!response.ok) throw new Error("Ulozeni selhalo.");
      setSyncStatus("Online ulozeno");
    })
    .catch(() => {
      setSyncStatus("Neulozeno online", "error");
    });
}

function formatDate(value) {
  if (!value) return "neni nastaveno";
  return dateFmt.format(new Date(`${value}T12:00:00`));
}

function daysUntil(value) {
  if (!value) return 9999;
  const today = new Date();
  const target = new Date(`${value}T12:00:00`);
  return Math.ceil((target - today) / 86400000);
}

function margin(unit) {
  return Number(unit.tenantRent || 0) - Number(unit.ownerRent || 0);
}

function serviceTotal(unit) {
  return normalizeServices(unit).reduce((sum, service) => sum + Number(service.tenantAdvance || 0), 0);
}

function semrealServiceTotal(unit) {
  return normalizeServices(unit).reduce((sum, service) => sum + Number(service.semrealAdvance || 0), 0);
}

function tenantPaymentTotal(unit) {
  return Number(unit.tenantRent || 0) + serviceTotal(unit);
}

function serviceActualTotal(unit) {
  return normalizeServices(unit).reduce((sum, service) => sum + Number(service.actualToDate || 0), 0);
}

function settlementMonths(unit) {
  return Number(unit.settlementMonths || CURRENT_MONTH);
}

function serviceAdvanceToDate(unit) {
  return serviceTotal(unit) * settlementMonths(unit);
}

function semrealAdvanceToDate(unit) {
  return semrealServiceTotal(unit) * settlementMonths(unit);
}

function finalSettlementTotal(unit) {
  return normalizeServices(unit).reduce((sum, service) => sum + Number(service.finalSettlement || 0), 0);
}

function settlementBalance(unit) {
  return serviceAdvanceToDate(unit) - serviceActualTotal(unit);
}

function finalTenantBalance(unit) {
  return serviceTotal(unit) * settlementMonths(unit) - finalSettlementTotal(unit);
}

function matchedTransactions(unit) {
  return (state.bankTransactions || []).filter((transaction) => transaction.matchedUnitId === unit.id);
}

function receivedThisMonth(unit) {
  return matchedTransactions(unit).reduce((sum, transaction) => sum + Math.max(Number(transaction.amount || 0), 0), 0);
}

function paymentStatus(unit) {
  const expected = tenantPaymentTotal(unit);
  const received = receivedThisMonth(unit);
  if (received >= expected) return "Zaplaceno";
  if (received > 0) return "Castecne";
  return unit.paid ? "Zaplaceno" : "Ke kontrole";
}

function paymentBadgeLevel(status) {
  return status === "Zaplaceno" ? "low" : status === "Castecne" ? "medium" : "high";
}

function parseAmount(value) {
  const cleaned = String(value || "")
    .replace(/\s/g, "")
    .replace("Kč", "")
    .replace(",", ".")
    .replace(/[^\d.-]/g, "");
  return Number(cleaned || 0);
}

function parseBankStatement(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.includes(";") ? ";" : ",";
      const parts = line.split(separator).map((part) => part.trim());
      const date = parts[0] || "";
      const amount = parseAmount(parts[1] || parts.find((part) => /-?\d+([,.]\d+)?/.test(part)) || 0);
      const description = parts.slice(2).join(" ") || line;
      return matchTransaction({ id: crypto.randomUUID(), date, amount, description });
    })
    .filter((transaction) => transaction.amount);
}

function matchTransaction(transaction) {
  const text = `${transaction.description} ${transaction.date}`.toLowerCase();
  let best = { unit: null, score: 0, confidence: "" };

  state.units.forEach((unit) => {
    let score = 0;
    const tenant = String(unit.tenant || "").toLowerCase();
    const owner = String(unit.owner || "").toLowerCase();
    const address = String(unit.address || "").toLowerCase();
    const addressParts = address.split(/[,\s]+/).filter((part) => part.length > 3);
    if (tenant && text.includes(tenant)) score += 6;
    if (owner && text.includes(owner)) score += 2;
    if (addressParts.some((part) => text.includes(part))) score += 4;
    if (Math.abs(Number(transaction.amount) - tenantPaymentTotal(unit)) <= 80) score += 5;
    if (Math.abs(Number(transaction.amount) - Number(unit.tenantRent || 0)) <= 80) score += 3;
    if (score > best.score) {
      best = { unit, score, confidence: score >= 6 ? "vysoka" : score >= 4 ? "stredni" : "" };
    }
  });

  return {
    ...transaction,
    matchedUnitId: best.score >= 4 ? best.unit.id : "",
    confidence: best.confidence
  };
}

function documentVisible(documentItem) {
  return roleView === "admin" || documentItem.access === roleView;
}

function accessLabel(access) {
  return {
    admin: "Jen spravce",
    owner: "Vlastnik + spravce",
    tenant: "Najemnik + spravce"
  }[access] || "Spravce";
}

function serviceLabel(service) {
  return `${service.label}: Semreal ${czk.format(service.semrealAdvance || 0)}, najemnik ${czk.format(service.tenantAdvance || 0)}`;
}

function servicesFromForm(form) {
  const services = Object.entries(SERVICE_TYPES).map(([type, label]) => ({
    id: crypto.randomUUID(),
    type,
    label,
    semrealAdvance: Number(form.get(`service_${type}_semreal`) || 0),
    tenantAdvance: Number(form.get(`service_${type}_tenant`) || 0),
    amount: Number(form.get(`service_${type}_tenant`) || 0),
    actualToDate: Math.round(Number(form.get(`service_${type}_semreal`) || 0) * CURRENT_MONTH * 0.92),
    finalSettlement: Math.round(Number(form.get(`service_${type}_semreal`) || 0) * 12 * 0.98)
  }));
  const otherName = String(form.get("service_other_name") || "").trim();
  const otherSemreal = Number(form.get("service_other_semreal") || 0);
  const otherTenant = Number(form.get("service_other_tenant") || 0);
  const otherFinal = Number(form.get("service_other_final") || 0);
  if (otherName && (otherSemreal > 0 || otherTenant > 0 || otherFinal > 0)) {
    services.push({
      id: crypto.randomUUID(),
      type: "other",
      label: otherName,
      semrealAdvance: otherSemreal,
      tenantAdvance: otherTenant,
      amount: otherTenant,
      actualToDate: Math.round(otherSemreal * CURRENT_MONTH * 0.92),
      finalSettlement: otherFinal || Math.round(otherSemreal * 12 * 0.98)
    });
  }
  return services.filter((service) => service.semrealAdvance > 0 || service.tenantAdvance > 0 || service.finalSettlement > 0);
}

function openDocumentModal(unitId) {
  const unit = state.units.find((item) => item.id === unitId);
  els.documentForm.reset();
  els.documentForm.elements.unitId.value = unitId;
  els.documentModalTitle.textContent = `Pridat soubor: ${unit?.address || "byt"}`;
  els.documentModal.showModal();
}

function openServiceModal(unitId) {
  const unit = state.units.find((item) => item.id === unitId);
  els.serviceForm.reset();
  els.serviceForm.elements.unitId.value = unitId;
  els.serviceModalTitle.textContent = `Upravit sluzby: ${unit?.address || "byt"}`;
  renderServiceEditor(normalizeServices(unit || {}));
  els.serviceModal.showModal();
}

function openEditUnitModal(unitId) {
  const unit = state.units.find((item) => item.id === unitId);
  if (!unit) return;
  els.editUnitForm.reset();
  els.editUnitModalTitle.textContent = `Upravit byt: ${unit.address}`;
  const form = els.editUnitForm.elements;
  form.unitId.value = unit.id;
  form.address.value = unit.address || "";
  form.layout.value = unit.layout || "";
  form.owner.value = unit.owner || "";
  form.tenant.value = unit.tenant || "";
  form.ownerRent.value = Number(unit.ownerRent || 0);
  form.tenantRent.value = Number(unit.tenantRent || 0);
  form.deposit.value = Number(unit.deposit || 0);
  form.ownerContractEnd.value = unit.ownerContractEnd || "";
  form.tenantContractEnd.value = unit.tenantContractEnd || "";
  form.settlementPeriod.value = unit.settlementPeriod || "";
  form.settlementMonths.value = unit.settlementMonths || "";
  form.status.value = unit.status || "Obsazeno";
  form.manager.value = unit.manager || "";
  form.note.value = unit.note || "";
  els.editUnitModal.showModal();
}

function renderServiceEditor(services) {
  els.serviceEditor.innerHTML = "";
  const rows = services.length ? services : [{ label: "", semrealAdvance: 0, tenantAdvance: 0, finalSettlement: 0 }];
  rows.forEach((service) => addServiceEditorRow(service));
}

function addServiceEditorRow(service = {}) {
  const row = document.createElement("div");
  row.className = "service-editor-row";
  row.innerHTML = `
    <input name="label" placeholder="Elektřina, plyn, SVJ, revize..." value="${escapeAttribute(service.label || "")}" />
    <input name="semrealAdvance" type="number" min="0" step="1" value="${Number(service.semrealAdvance || 0)}" />
    <input name="tenantAdvance" type="number" min="0" step="1" value="${Number(service.tenantAdvance || 0)}" />
    <input name="finalSettlement" type="number" min="0" step="0.01" value="${Number(service.finalSettlement || 0)}" />
    <button class="ghost-btn small" type="button" data-remove-service-row>Smazat</button>
  `;
  row.querySelector("[data-remove-service-row]").addEventListener("click", () => {
    row.remove();
    if (!els.serviceEditor.children.length) addServiceEditorRow();
  });
  els.serviceEditor.append(row);
}

function servicesFromEditor() {
  return [...els.serviceEditor.querySelectorAll(".service-editor-row")].map((row) => {
    const label = row.querySelector('[name="label"]').value.trim();
    const semrealAdvance = Number(row.querySelector('[name="semrealAdvance"]').value || 0);
    const tenantAdvance = Number(row.querySelector('[name="tenantAdvance"]').value || 0);
    const finalSettlement = Number(row.querySelector('[name="finalSettlement"]').value || 0);
    return {
      id: crypto.randomUUID(),
      type: "custom",
      label,
      semrealAdvance,
      tenantAdvance,
      amount: tenantAdvance,
      actualToDate: finalSettlement,
      finalSettlement
    };
  }).filter((service) => service.label && (service.semrealAdvance > 0 || service.tenantAdvance > 0 || service.finalSettlement > 0));
}

function escapeAttribute(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, "utf-8");
  });
}

function risk(unit) {
  const tenantDays = daysUntil(unit.tenantContractEnd);
  const ownerDays = daysUntil(unit.ownerContractEnd);
  if (unit.status !== "Obsazeno" || !unit.paid || margin(unit) < 2500 || tenantDays < 45) return "high";
  if (ownerDays < 120 || tenantDays < 90 || margin(unit) < 4500) return "medium";
  return "low";
}

function riskLabel(level) {
  return { high: "Vysoke riziko", medium: "Stredni riziko", low: "Nizke riziko" }[level];
}

function filteredUnits() {
  return state.units.filter((unit) => {
    const haystack = [unit.address, unit.layout, unit.owner, unit.tenant, unit.manager, unit.status].join(" ").toLowerCase();
    return haystack.includes(query.toLowerCase()) && (statusFilter === "all" || unit.status === statusFilter);
  });
}

function totals(units = state.units) {
  const ownerRent = units.reduce((sum, unit) => sum + Number(unit.ownerRent || 0), 0);
  const tenantRent = units.reduce((sum, unit) => sum + Number(unit.tenantRent || 0), 0);
  const services = units.reduce((sum, unit) => sum + serviceTotal(unit), 0);
  return { ownerRent, tenantRent, services, tenantTotal: tenantRent + services, margin: tenantRent - ownerRent };
}

function render() {
  const allTotals = totals();
  document.querySelector("#kpiUnits").textContent = state.units.length;
  document.querySelector("#kpiOccupied").textContent = `${state.units.filter((unit) => unit.status === "Obsazeno").length} obsazeno`;
  document.querySelector("#kpiOwnerRent").textContent = czk.format(allTotals.ownerRent);
  document.querySelector("#kpiTenantRent").textContent = czk.format(allTotals.tenantTotal);
  document.querySelector("#kpiMargin").textContent = czk.format(allTotals.margin);
  document.querySelector("#kpiMarginRate").textContent = `${allTotals.tenantRent ? Math.round((allTotals.margin / allTotals.tenantRent) * 100) : 0} % z prijmu`;
  els.sidebarMargin.textContent = czk.format(allTotals.margin);

  const maxBar = Math.max(allTotals.ownerRent, allTotals.tenantTotal, Math.abs(allTotals.margin), 1);
  setBar("#ownerBar", allTotals.ownerRent, maxBar, "#64748b");
  setBar("#tenantBar", allTotals.tenantTotal, maxBar, "#1f6feb");
  setBar("#marginBar", Math.max(allTotals.margin, 0), maxBar, "#15803d");

  renderPriorityUnits();
  renderUnitCards();
  renderContracts();
  renderPayments();
  renderTasks();
  renderPilot();
  renderTimeline();
}

function setBar(selector, value, max, color) {
  const el = document.querySelector(selector);
  el.style.setProperty("--w", `${Math.max(7, Math.round((value / max) * 100))}%`);
  el.style.setProperty("--bar", color);
}

function renderPriorityUnits() {
  const units = filteredUnits()
    .map((unit) => ({ ...unit, risk: risk(unit) }))
    .filter((unit) => riskFilter === "all" || unit.risk === riskFilter)
    .sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.risk] - { high: 0, medium: 1, low: 2 }[b.risk]));

  els.priorityUnits.innerHTML = units.map((unit) => `
    <article class="unit-row">
      <div>
        <strong>${unit.address}</strong>
        <small>${unit.layout} · vlastnik ${unit.owner} · najemnik ${unit.tenant || "volne"}</small>
        <div class="meta">Marze ${czk.format(margin(unit))} · zalohy najemnik ${czk.format(serviceTotal(unit))} · Semreal ${czk.format(semrealServiceTotal(unit))} · smlouva najemnika do ${formatDate(unit.tenantContractEnd)}</div>
      </div>
      <span class="badge ${unit.risk}">${riskLabel(unit.risk)}</span>
    </article>
  `).join("") || empty("Zadne byty neodpovidaji filtru.");
}

function renderUnitCards() {
  els.unitCards.innerHTML = filteredUnits().map((unit) => {
    const level = risk(unit);
    const documents = (unit.documents || []).filter(documentVisible);
    return `
      <article class="unit-card">
        <div class="card-head">
          <div>
            <strong>${unit.address}</strong>
            <span class="meta">${unit.layout} · ${unit.status}</span>
          </div>
          <span class="badge ${level}">${riskLabel(level)}</span>
        </div>
        <div class="metrics">
          <div class="metric"><span>Vlastnik</span><strong>${czk.format(unit.ownerRent)}</strong></div>
          <div class="metric"><span>Najemnik</span><strong>${czk.format(tenantPaymentTotal(unit))}</strong></div>
          <div class="metric"><span>Marze</span><strong>${czk.format(margin(unit))}</strong></div>
        </div>
        <div class="service-box">
          <div class="subhead">Zalohy na sluzby</div>
          ${normalizeServices(unit).length ? normalizeServices(unit).map((service) => `
            <div class="service-line">
              <strong>${service.label}</strong>
              <span>Semreal ${czk.format(service.semrealAdvance || 0)}</span>
              <span>Najemnik ${czk.format(service.tenantAdvance || 0)}</span>
              <span>Konecne ${czk.format(service.finalSettlement || 0)}</span>
            </div>
          `).join("") : `<div class="meta">Bez zaloh na sluzby.</div>`}
        </div>
        <div class="document-box">
          <div class="subhead">Dokumenty a fotky</div>
          <div class="folder-grid">
            ${["admin", "owner", "tenant"].map((access) => `
              <div class="folder ${roleView === "admin" || roleView === access ? "" : "locked"}">
                <strong>${accessLabel(access)}</strong>
                <span>${(unit.documents || []).filter((doc) => doc.access === access).length} souboru</span>
              </div>
            `).join("")}
          </div>
          <div class="document-list">
            ${documents.length ? documents.map((doc) => `
              <a class="document-item" ${documentLinkAttributes(doc)}>
                <span>
                  <strong>${doc.title}</strong>
                  <small>${doc.category} · ${accessLabel(doc.access)} · ${doc.fileName || "bez souboru"}</small>
                </span>
                <em>${doc.fileType && doc.fileType.startsWith("image/") ? "foto" : "dok."}</em>
              </a>
            `).join("") : `<div class="meta">Pro tento pohled nejsou zadne dokumenty.</div>`}
          </div>
        </div>
        <div class="meta">Vlastnik: ${unit.owner}<br>Najemnik: ${unit.tenant || "zatim bez najemnika"}<br>Kauce: ${czk.format(unit.deposit || 0)}</div>
        <div class="meta">${unit.note || "Bez poznamky"}</div>
        <div class="card-actions">
          <button class="ghost-btn" type="button" data-edit-unit="${unit.id}">Upravit byt</button>
          <button class="ghost-btn" type="button" data-edit-services="${unit.id}">Upravit sluzby</button>
          <button class="ghost-btn" type="button" data-add-document="${unit.id}">Pridat dokument</button>
          <button class="ghost-btn" type="button" data-delete="${unit.id}">Smazat zaznam</button>
        </div>
      </article>
    `;
  }).join("") || empty("Zatim tu neni zadny byt.");

  els.unitCards.querySelectorAll("[data-add-document]").forEach((button) => {
    button.addEventListener("click", () => openDocumentModal(button.dataset.addDocument));
  });

  els.unitCards.querySelectorAll("[data-edit-unit]").forEach((button) => {
    button.addEventListener("click", () => openEditUnitModal(button.dataset.editUnit));
  });

  els.unitCards.querySelectorAll("[data-edit-services]").forEach((button) => {
    button.addEventListener("click", () => openServiceModal(button.dataset.editServices));
  });

  els.unitCards.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.units = state.units.filter((unit) => unit.id !== button.dataset.delete);
      saveState();
      render();
    });
  });
}

function documentLinkAttributes(doc) {
  if (doc.dataUrl) return `href="${doc.dataUrl}" download="${doc.fileName || doc.title}"`;
  if (doc.path) return `href="${doc.path}" target="_blank"`;
  return "";
}

function renderContracts() {
  els.contractsTable.innerHTML = filteredUnits().map((unit) => {
    const tenantDays = daysUntil(unit.tenantContractEnd);
    const notice = tenantDays < 45 ? "Obnovit nebo uvolnit byt" : daysUntil(unit.ownerContractEnd) < 90 ? "Prodlouzit s vlastnikem" : "V poradku";
    return `
      <tr>
        <td>${unit.address}</td>
        <td>${unit.owner}</td>
        <td>${unit.tenant || "volne"}</td>
        <td>${formatDate(unit.ownerContractEnd)}</td>
        <td>${formatDate(unit.tenantContractEnd)}</td>
        <td><span class="badge ${notice === "V poradku" ? "low" : "high"}">${notice}</span></td>
      </tr>
    `;
  }).join("");
}

function renderPayments() {
  renderBankImportSummary();
  renderSettlementBoard();
  els.paymentBoard.innerHTML = filteredUnits().map((unit) => `
    <article class="payment-card">
      <header>
        <strong>${unit.address}</strong>
        <span class="badge ${paymentBadgeLevel(paymentStatus(unit))}">${paymentStatus(unit)}</span>
      </header>
      <div class="payment-line"><span>Odeslat vlastnikovi</span><strong>${czk.format(unit.ownerRent)}</strong></div>
      <div class="payment-line"><span>Najem od najemnika</span><strong>${czk.format(unit.tenantRent)}</strong></div>
      <div class="payment-line"><span>Zalohy od najemnika</span><strong>${czk.format(serviceTotal(unit))}</strong></div>
      <div class="payment-line"><span>Zalohy placene Semrealem</span><strong>${czk.format(semrealServiceTotal(unit))}</strong></div>
      <div class="service-breakdown">
        ${normalizeServices(unit).length ? normalizeServices(unit).map((service) => `
          <div class="service-line">
            <strong>${service.label}</strong>
            <span>Semreal ${czk.format(service.semrealAdvance || 0)}</span>
            <span>Najemnik ${czk.format(service.tenantAdvance || 0)}</span>
            <span>Konecne ${czk.format(service.finalSettlement || 0)}</span>
          </div>
        `).join("") : `<div class="meta">Tento byt nema nastavene zalohy.</div>`}
      </div>
      <div class="payment-line total"><span>Celkem vybrat</span><strong>${czk.format(tenantPaymentTotal(unit))}</strong></div>
      <div class="payment-line"><span>Prijato z vypisu</span><strong>${czk.format(receivedThisMonth(unit))}</strong></div>
      <div class="payment-line"><span>Hruba marze</span><strong>${czk.format(margin(unit))}</strong></div>
      <button class="ghost-btn" type="button" data-toggle-paid="${unit.id}">${unit.paid ? "Vratit ke kontrole" : "Oznacit zaplaceno"}</button>
    </article>
  `).join("");

  els.paymentBoard.querySelectorAll("[data-toggle-paid]").forEach((button) => {
    button.addEventListener("click", () => {
      const unit = state.units.find((item) => item.id === button.dataset.togglePaid);
      unit.paid = !unit.paid;
      saveState();
      render();
    });
  });
}

function renderBankImportSummary() {
  const transactions = state.bankTransactions || [];
  const matched = transactions.filter((transaction) => transaction.matchedUnitId).length;
  els.bankImportResult.textContent = transactions.length
    ? `${transactions.length} pohybu ve vypisu, ${matched} sparovano s bytem.`
    : "Zatim neni nahrany zadny vypis.";
  els.bankMatchList.innerHTML = transactions.slice(0, 8).map((transaction) => {
    const unit = state.units.find((item) => item.id === transaction.matchedUnitId);
    return `
      <article class="bank-match">
        <div>
          <strong>${czk.format(transaction.amount)}</strong>
          <small>${transaction.date || "bez data"} · ${transaction.description || "bez popisu"}</small>
        </div>
        <span class="badge ${unit ? "low" : "medium"}">${unit ? `${unit.tenant || unit.address} · ${transaction.confidence}` : "nesparovano"}</span>
      </article>
    `;
  }).join("") || `<div class="meta">Po importu se tady ukazou nalezene platby.</div>`;
}

function renderSettlementBoard() {
  els.settlementBoard.innerHTML = filteredUnits().map((unit) => {
    const balance = settlementBalance(unit);
    const finalBalance = finalTenantBalance(unit);
    const level = balance >= 0 ? "low" : "high";
    return `
      <article class="settlement-card">
        <header>
          <strong>${unit.address}</strong>
          <span class="badge ${level}">${balance >= 0 ? "Preplatek" : "Nedoplatek"}</span>
        </header>
        <div class="meta">${unit.settlementPeriod ? `Obdobi vyuctovani: ${unit.settlementPeriod}` : `Obdobi vyuctovani: ${settlementMonths(unit)} mesicu`}</div>
        <div class="payment-line"><span>Zalohy najemnik YTD</span><strong>${czk.format(serviceAdvanceToDate(unit))}</strong></div>
        <div class="payment-line"><span>Zalohy Semreal YTD</span><strong>${czk.format(semrealAdvanceToDate(unit))}</strong></div>
        <div class="payment-line"><span>Skutecne naklady YTD</span><strong>${czk.format(serviceActualTotal(unit))}</strong></div>
        <div class="payment-line total"><span>Prubezny rozdil</span><strong>${czk.format(balance)}</strong></div>
        <div class="payment-line"><span>Konecne vyuctovani</span><strong>${czk.format(finalSettlementTotal(unit))}</strong></div>
        <div class="payment-line total"><span>Odhad konecneho rozdilu</span><strong>${czk.format(finalBalance)}</strong></div>
        <div class="service-breakdown">
          ${normalizeServices(unit).map((service) => `
            <div class="service-line">
              <strong>${service.label}</strong>
              <span>Semreal ${czk.format(service.semrealAdvance || 0)}</span>
              <span>Najemnik ${czk.format(service.tenantAdvance || 0)}</span>
              <span>Konecne ${czk.format(service.finalSettlement || 0)}</span>
            </div>
          `).join("") || `<div class="meta">Bez nastavenych sluzeb.</div>`}
        </div>
      </article>
    `;
  }).join("");
}

function renderTasks() {
  els.taskList.innerHTML = state.tasks.map((task) => `
    <article class="task-row ${task.done ? "done" : ""}">
      <label>
        <input type="checkbox" ${task.done ? "checked" : ""} data-task="${task.id}" />
        <span>${task.text}</span>
      </label>
      <button class="ghost-btn small" type="button" data-remove-task="${task.id}">Smazat</button>
    </article>
  `).join("") || empty("Zadne ukoly.");

  els.taskList.querySelectorAll("[data-task]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const task = state.tasks.find((item) => item.id === checkbox.dataset.task);
      task.done = checkbox.checked;
      saveState();
      render();
    });
  });

  els.taskList.querySelectorAll("[data-remove-task]").forEach((button) => {
    button.addEventListener("click", () => {
      state.tasks = state.tasks.filter((task) => task.id !== button.dataset.removeTask);
      saveState();
      render();
    });
  });
}

function renderPilot() {
  els.pilotChecklist.innerHTML = PILOT_CHECKLIST.map((item, index) => `
    <label class="check-row">
      <input type="checkbox" data-pilot-check="${index}" ${state.pilotChecklist[index] ? "checked" : ""} />
      <span>${item}</span>
    </label>
  `).join("");

  els.pilotChecklist.querySelectorAll("[data-pilot-check]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      state.pilotChecklist[checkbox.dataset.pilotCheck] = checkbox.checked;
      saveState();
      renderPilot();
    });
  });

  const feedback = [...(state.pilotFeedback || [])].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  els.feedbackList.innerHTML = feedback.map((item) => `
    <article class="feedback-item ${item.status === "done" ? "done" : ""}">
      <div>
        <div class="feedback-head">
          <strong>${item.screen}</strong>
          <span class="badge ${item.priority}">${priorityLabel(item.priority)}</span>
          <span class="badge ${item.status === "done" ? "low" : "medium"}">${item.status === "done" ? "Vyreseno" : "Otevreno"}</span>
        </div>
        <p>${item.text}</p>
        <small>${formatDate(item.createdAt)}</small>
      </div>
      <div class="feedback-actions">
        <button class="ghost-btn small" type="button" data-toggle-feedback="${item.id}">${item.status === "done" ? "Otevrit" : "Vyresit"}</button>
        <button class="ghost-btn small" type="button" data-remove-feedback="${item.id}">Smazat</button>
      </div>
    </article>
  `).join("") || `<div class="unit-row"><strong>Zatim zadne pripominky.</strong><small>Prvni test muze zacit bytem 4460/15.</small></div>`;

  els.feedbackList.querySelectorAll("[data-toggle-feedback]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = state.pilotFeedback.find((feedbackItem) => feedbackItem.id === button.dataset.toggleFeedback);
      item.status = item.status === "done" ? "open" : "done";
      saveState();
      renderPilot();
    });
  });

  els.feedbackList.querySelectorAll("[data-remove-feedback]").forEach((button) => {
    button.addEventListener("click", () => {
      state.pilotFeedback = state.pilotFeedback.filter((item) => item.id !== button.dataset.removeFeedback);
      saveState();
      renderPilot();
    });
  });
}

function priorityLabel(priority) {
  return { high: "Vysoka", medium: "Stredni", low: "Nizka" }[priority] || "Stredni";
}

function renderTimeline() {
  const items = state.units.flatMap((unit) => [
    { title: `Konec smlouvy najemnika: ${unit.address}`, date: unit.tenantContractEnd, detail: unit.tenant || "volne" },
    { title: `Konec smlouvy s vlastnikem: ${unit.address}`, date: unit.ownerContractEnd, detail: unit.owner }
  ])
    .filter((item) => item.date)
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date))
    .slice(0, 5);

  els.timeline.innerHTML = items.map((item) => `
    <article class="timeline-item">
      <div>
        <strong>${item.title}</strong>
        <small>${item.detail}</small>
      </div>
      <span class="badge ${daysUntil(item.date) < 45 ? "high" : "medium"}">${formatDate(item.date)}</span>
    </article>
  `).join("");
}

function empty(text) {
  return `<div class="unit-row"><strong>${text}</strong><small>Zmen filtr nebo pridej novy zaznam.</small></div>`;
}

function switchView(view) {
  activeView = view;
  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  document.querySelector(`#${view}View`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  els.pageTitle.textContent = {
    dashboard: "Prehled portfolia",
    units: "Evidence bytu",
    contracts: "Smlouvy a zavazky",
    payments: "Platby a cashflow",
    tasks: "Ukoly",
    pilot: "Pilotni provoz"
  }[view];
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

document.querySelectorAll(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    statusFilter = button.dataset.status;
    document.querySelectorAll(".segment").forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

document.querySelector("#riskFilter").addEventListener("change", (event) => {
  riskFilter = event.target.value;
  renderPriorityUnits();
});

els.searchInput.addEventListener("input", (event) => {
  query = event.target.value;
  render();
});

document.querySelector("#openUnitModalBtn").addEventListener("click", () => els.unitModal.showModal());
document.querySelector("#closeUnitModalBtn").addEventListener("click", () => els.unitModal.close());
document.querySelector("#closeEditUnitModalBtn").addEventListener("click", () => els.editUnitModal.close());

els.unitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(els.unitForm);
  state.units.unshift({
    id: crypto.randomUUID(),
    address: form.get("address"),
    layout: form.get("layout"),
    owner: form.get("owner"),
    tenant: form.get("tenant"),
    ownerRent: Number(form.get("ownerRent")),
    tenantRent: Number(form.get("tenantRent")),
    services: servicesFromForm(form),
    deposit: Number(form.get("deposit")),
    ownerContractEnd: form.get("ownerContractEnd"),
    tenantContractEnd: form.get("tenantContractEnd"),
    status: form.get("status"),
    manager: form.get("manager"),
    note: form.get("note"),
    paid: false,
    documents: []
  });
  els.unitForm.reset();
  els.unitModal.close();
  saveState();
  render();
  switchView("units");
});

els.editUnitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(els.editUnitForm);
  const unit = state.units.find((item) => item.id === form.get("unitId"));
  if (!unit) return;
  unit.address = form.get("address");
  unit.layout = form.get("layout");
  unit.owner = form.get("owner");
  unit.tenant = form.get("tenant");
  unit.ownerRent = Number(form.get("ownerRent"));
  unit.tenantRent = Number(form.get("tenantRent"));
  unit.deposit = Number(form.get("deposit"));
  unit.ownerContractEnd = form.get("ownerContractEnd");
  unit.tenantContractEnd = form.get("tenantContractEnd");
  unit.settlementPeriod = form.get("settlementPeriod");
  unit.settlementMonths = Number(form.get("settlementMonths") || 0) || "";
  unit.status = form.get("status");
  unit.manager = form.get("manager");
  unit.note = form.get("note");
  saveState();
  els.editUnitModal.close();
  render();
});

document.querySelector("#closeDocumentModalBtn").addEventListener("click", () => els.documentModal.close());
document.querySelector("#closeServiceModalBtn").addEventListener("click", () => els.serviceModal.close());
document.querySelector("#addServiceRowBtn").addEventListener("click", () => addServiceEditorRow());

els.roleView.addEventListener("change", (event) => {
  roleView = event.target.value;
  renderUnitCards();
});

els.documentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(els.documentForm);
  const unit = state.units.find((item) => item.id === form.get("unitId"));
  if (!unit) return;

  const file = els.documentForm.elements.file.files[0];
  let dataUrl = "";
  if (file && file.size < (ONLINE_MODE ? 15000000 : 1800000)) {
    dataUrl = await readFileAsDataUrl(file);
  }

  unit.documents = unit.documents || [];
  unit.documents.unshift({
    id: crypto.randomUUID(),
    title: String(form.get("title")).trim(),
    category: form.get("category"),
    access: form.get("access"),
    fileName: file?.name || "",
    fileType: file?.type || "",
    size: file?.size || 0,
    dataUrl,
    note: form.get("note"),
    createdAt: new Date().toISOString().slice(0, 10)
  });
  saveState();
  els.documentModal.close();
  renderUnitCards();
});

els.serviceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const unit = state.units.find((item) => item.id === els.serviceForm.elements.unitId.value);
  if (!unit) return;
  unit.services = servicesFromEditor();
  saveState();
  els.serviceModal.close();
  render();
});

document.querySelector("#resetDemoBtn").addEventListener("click", () => {
  state = structuredClone(demoData);
  saveState();
  els.unitModal.close();
  render();
});

document.querySelector("#markMonthPaidBtn").addEventListener("click", () => {
  state.units = state.units.map((unit) => ({ ...unit, paid: true }));
  saveState();
  render();
});

document.querySelector("#importBankBtn").addEventListener("click", async () => {
  const file = els.bankStatementFile.files[0];
  const fileText = await readFileAsText(file);
  const pastedText = els.bankStatementText.value;
  const imported = parseBankStatement(`${fileText}\n${pastedText}`);
  state.bankTransactions = imported;
  state.units = state.units.map((unit) => ({
    ...unit,
    paid: imported.some((transaction) => transaction.matchedUnitId === unit.id && transaction.amount >= tenantPaymentTotal(unit))
      ? true
      : unit.paid
  }));
  saveState();
  renderPayments();
});

document.querySelector("#clearBankImportBtn").addEventListener("click", () => {
  state.bankTransactions = [];
  els.bankStatementFile.value = "";
  els.bankStatementText.value = "";
  saveState();
  renderPayments();
});

els.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.tasks.unshift({ id: crypto.randomUUID(), text: els.taskInput.value.trim(), done: false });
  els.taskInput.value = "";
  saveState();
  render();
});

els.feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(els.feedbackForm);
  state.pilotFeedback.unshift({
    id: crypto.randomUUID(),
    screen: form.get("screen"),
    priority: form.get("priority"),
    text: String(form.get("text")).trim(),
    status: "open",
    createdAt: new Date().toISOString().slice(0, 10)
  });
  els.feedbackForm.reset();
  saveState();
  renderPilot();
});

document.querySelector("#exportPilotBtn").addEventListener("click", () => {
  const rows = [
    ["datum", "obrazovka", "priorita", "stav", "pripominka"],
    ...(state.pilotFeedback || []).map((item) => [item.createdAt, item.screen, priorityLabel(item.priority), item.status, item.text])
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pilotni-pripominky.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#exportCsvBtn").addEventListener("click", () => {
  const header = ["adresa", "dispozice", "vlastnik", "najemnik", "najem_vlastnikovi", "najem_od_najemnika", "zalohy_semreal", "zalohy_najemnik", "konecne_vyuctovani", "rozpis_sluzeb", "kauce", "marze", "dokumenty", "stav"];
  const rows = state.units.map((unit) => [
    unit.address,
    unit.layout,
    unit.owner,
    unit.tenant,
    unit.ownerRent,
    unit.tenantRent,
    semrealServiceTotal(unit),
    serviceTotal(unit),
    finalSettlementTotal(unit),
    normalizeServices(unit).map(serviceLabel).join("; "),
    unit.deposit,
    margin(unit),
    (unit.documents || []).length,
    unit.status
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "garantovany-najem-export.csv";
  link.click();
  URL.revokeObjectURL(url);
});

render();
hydrateStateFromServer();
