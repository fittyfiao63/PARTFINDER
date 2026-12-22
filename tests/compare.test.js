// Запуск: node tests/compare.test.js
global.window = {};
require("../js/catalog.js");
require("../js/catalog-real.js");
require("../js/network-schema.js");
require("../js/network-rules.js");
require("../js/compare.js");
const { compare } = window.PARTFINDER_COMPARE;
const cat = window.PARTFINDER_CATALOG;
const byModel = m => cat.find(x => x.model === m);
let fails = 0, total = 0;
function t(name, got, want) { total++; const ok = got === want; if (!ok) fails++; console.log((ok ? "OK   " : "FAIL ") + name + (ok ? "" : "  ожидали=" + want + " получили=" + got)); }

// --- Демо-каталог: коммутаторы (кейс из теста 0.2)
const src = byModel("PF-SW-24P-4S");
t("PoE 300 Вт против 370 Вт -> условный (раньше было «не подходит»)", compare(src, byModel("EX-24G-4S-POE")).verdict, "conditional");
t("Коммутатор без PoE -> не подходит", compare(src, byModel("ST-48G-4X")).verdict, "no");
t("Лучше по всем параметрам, ничего не хуже -> улучшенный", compare(src, byModel("DP-24G-4S-POE-PLUS")).verdict, "improved");
t("Идентичная копия -> полный", compare(src, JSON.parse(JSON.stringify(src))).verdict, "full");
t("Процент у условного аналога высокий, но статус не «полный»", compare(src, byModel("EX-24G-4S-POE")).score >= 90, true);
t("Режим strict: PoE-бюджет ниже -> не подходит", compare(src, byModel("EX-24G-4S-POE"), "strict").verdict, "no");
t("Режим flexible: коммутатор без PoE -> условный с предупреждением", compare(src, byModel("ST-48G-4X"), "flexible").verdict, "conditional");

// --- Неизвестные данные не считаются совпадением
const unk = JSON.parse(JSON.stringify(byModel("EX-24G-4S-POE"))); delete unk.specs.poe_type; unk.specs.poe_budget_w = 370;
t("Нет данных по критическому PoE -> условный, не полный", compare(src, unk).verdict, "conditional");
t("Подтипы разные -> не подходит", compare(src, { category: "network", subtype: "router", specs: {} }).verdict, "no");
t("Разные категории -> не подходит", compare(src, byModel("PF-NVME-1T")).verdict, "no");

// --- SSD / RAM
t("SSD чуть медленнее, остальное равно -> условный", compare(byModel("PF-NVME-1T"), byModel("EF-P4-1TB")).verdict, "conditional");
const ssdBad = JSON.parse(JSON.stringify(byModel("EF-P4-1TB"))); ssdBad.specs.interface = "SATA III";
t("SSD с другим интерфейсом -> не подходит", compare(byModel("PF-NVME-1T"), ssdBad).verdict, "no");
t("RAM идентичная -> полный", compare(byModel("PF-DDR5-32ECC"), byModel("ER-DDR5-32R")).verdict, "full");
const ramNoEcc = JSON.parse(JSON.stringify(byModel("ER-DDR5-32R"))); ramNoEcc.specs.ecc = "Нет";
t("RAM без ECC при исходном ECC -> не подходит", compare(byModel("PF-DDR5-32ECC"), ramNoEcc).verdict, "no");

// --- Остальные 5 подтипов сети (фикстуры в тесте, не в каталоге)
function mk(subtype, specs) { return { category: "network", subtype, specs }; }
const fx = {
  router: { wan_ports: 1, lan_ports: 4, port_speed_mbps: 1000, throughput_mbps: 900, vpn_throughput_mbps: 200, routing_protocols: ["OSPF", "BGP"], interfaces: ["RJ45", "SFP"], form_factor: "Rack" },
  nic: { ports: 2, port_speed_mbps: 10000, interface: "PCIe 3.0 x8", connector: "SFP+", media: "Fiber", offloads: ["SR-IOV"], bracket: "Low Profile" },
  transceiver: { form_factor: "SFP+", data_rate_mbps: 10000, fiber_type: "SM", wavelength_nm: 1310, reach_km: 10, connector: "LC", duplex: "Duplex", coding: ["10GBASE-LR"], compatibility: ["Cisco"] },
  cable: { medium: "Fiber", connector_a: "LC", connector_b: "LC", length_m: 5, category: "OS2", fiber_type: "OS2", polarity: "A-B", shielding: "None" },
  adapter: { interface: "USB-C", connector: "RJ45", port_speed_mbps: 2500, media: "Copper", ports: 1, power_delivery: "Нет", supported_standards: ["802.3bz"] }
};
const clone = o => JSON.parse(JSON.stringify(o));
Object.keys(fx).forEach(sub => {
  const a = mk(sub, fx[sub]);
  t(sub + ": идентичный -> полный", compare(a, mk(sub, clone(fx[sub]))).verdict, "full");
});
let c;
c = clone(fx.router); c.throughput_mbps = 700; t("router: меньшая производительность -> условный", compare(mk("router", fx.router), mk("router", c)).verdict, "conditional");
c = clone(fx.router); c.interfaces = ["RJ45"]; t("router: нет нужного интерфейса -> не подходит", compare(mk("router", fx.router), mk("router", c)).verdict, "no");
c = clone(fx.nic); c.connector = "RJ45"; t("nic: другой разъём -> не подходит", compare(mk("nic", fx.nic), mk("nic", c)).verdict, "no");
c = clone(fx.nic); c.ports = 4; t("nic: больше портов -> улучшенный", compare(mk("nic", fx.nic), mk("nic", c)).verdict, "improved");
c = clone(fx.transceiver); c.wavelength_nm = 1550; t("transceiver: другая длина волны -> не подходит", compare(mk("transceiver", fx.transceiver), mk("transceiver", c)).verdict, "no");
c = clone(fx.transceiver); c.reach_km = 40; t("transceiver: больше дальность -> улучшенный", compare(mk("transceiver", fx.transceiver), mk("transceiver", c)).verdict, "improved");
c = clone(fx.cable); c.connector_b = "SC"; t("cable: другой разъём -> не подходит", compare(mk("cable", fx.cable), mk("cable", c)).verdict, "no");
c = clone(fx.cable); c.length_m = 10; t("cable: другая длина -> условный", compare(mk("cable", fx.cable), mk("cable", c)).verdict, "conditional");
c = clone(fx.adapter); c.port_speed_mbps = 1000; t("adapter: скорость ниже -> условный", compare(mk("adapter", fx.adapter), mk("adapter", c)).verdict, "conditional");
c = clone(fx.adapter); c.interface = "USB-A"; t("adapter: другой интерфейс -> не подходит", compare(mk("adapter", fx.adapter), mk("adapter", c)).verdict, "no");


// --- 0.4: реальные записи
const M = m => byModel(m);
t("SNR 48-POE -> 24-POE: меньше портов и PoE-бюджета -> условный", compare(M("SNR-S2989G-48TX-POE"), M("SNR-S2989G-24TX-POE")).verdict, "conditional");
t("SNR 48-POE -> 48TX без PoE -> не подходит", compare(M("SNR-S2989G-48TX-POE"), M("SNR-S2989G-48TX")).verdict, "no");
t("SNR 24-POE -> 48-POE: больше портов и бюджета -> улучшенный", compare(M("SNR-S2989G-24TX-POE"), M("SNR-S2989G-48TX-POE")).verdict, "improved");
t("HDD 8 ТБ -> 6 ТБ -> условный (меньше ёмкость)", compare(M("ST8000VX009"), M("ST6000VX008")).verdict, "conditional");
t("HDD 6 ТБ -> 8 ТБ -> улучшенный", compare(M("ST6000VX008"), M("ST8000VX009")).verdict, "improved");
t("HDD -> SSD: разные подтипы -> не подходит", compare(M("ST8000VX009"), M("PF-NVME-1T")).verdict, "no");
const hddSmr = JSON.parse(JSON.stringify(M("ST6000VX008"))); hddSmr.specs.recording = "SMR";
t("HDD CMR -> SMR -> не подходит", compare(M("ST6000VX008"), hddSmr).verdict, "no");
const rm = compare(M("M321R8GA0EB2-CCP"), M("M321R8GA0PB2-CCP"));
t("RAM: нет данных по рангам -> всё равно полный, но с пометкой", rm.verdict === "full" && rm.verdictText.includes("не все параметры известны"), true);
t("RAM Samsung -> DDR5 без ECC -> не подходит", (function(){const c=JSON.parse(JSON.stringify(M("M321R8GA0EB2-CCP")));c.specs.ecc="Нет";return compare(M("M321R8GA0EB2-CCP"),c).verdict;})(), "no");
t("Русские подписи полей есть", window.PARTFINDER_COMPARE.fieldLabels(M("ST8000VX009")).recording, "Технология записи (CMR/SMR)");

// --- 0.5 (этап 2): Micron
t("Micron 64 ГБ 7200 -> Samsung 64 ГБ 6400: ничего не хуже, скорость выше -> улучшенный", compare(M("M321R8GA0EB2-CCP"), M("MTC40F2046S1RC72BH1")).verdict.startsWith("improved") || compare(M("M321R8GA0EB2-CCP"), M("MTC40F2046S1RC72BH1")).verdict === "improved", true);
t("Micron 128 ГБ -> 64 ГБ: меньше ёмкость -> условный", compare(M("MTC40F2047S1RC64BB1"), M("MTC40F2046S1RC72BH1")).verdict, "conditional");
t("Samsung 64 ГБ -> Micron 128 ГБ: больше ёмкость -> улучшенный", compare(M("M321R8GA0EB2-CCP"), M("MTC40F2047S1RC64BB1")).verdict, "improved");

// --- 0.6 (этап 3a): мониторы
const MSI = M("PRO MP275QPDG"), IRB = M("SmartView ISM27FIDT");
t("Монитор MSI -> IRBIS: нет USB-C входа -> не подходит", compare(MSI, IRB).verdict, "no");
t("Монитор IRBIS -> MSI: нет сенсора и VGA -> не подходит", compare(IRB, MSI).verdict, "no");
t("Монитор MSI -> Philips 276B1: частота и PD ниже -> условный", compare(MSI, M("276B1")).verdict, "conditional");
t("Монитор MSI -> iiyama: PD 65 против 98 -> условный", compare(MSI, M("ProLite XUB2797QSN-B2")).verdict, "conditional");
t("Монитор MSI -> Dell: нет данных по видеовходам -> условный", compare(MSI, M("Pro P2726DEV")).verdict, "conditional");
const ma = compare(MSI, M("VA27ACFSN"));
t("Монитор MSI -> ASUS: полный по известным, с пометкой", ma.verdict === "full" && ma.verdictText.includes("не все параметры известны"), true);
const touchMon = JSON.parse(JSON.stringify(M("VA27ACFSN"))); touchMon.specs.touch = "Да";
t("Монитор: у кандидата есть сенсор, у исходного нет -> не хуже (улучшение)", compare(M("VA27ACFSN"), touchMon).verdict === "improved", true);
t("Монитор 24 дюйма вместо 27 -> не подходит", (function(){const c=JSON.parse(JSON.stringify(MSI));c.specs.diagonal_in=24;return compare(MSI,c).verdict;})(), "no");

// --- 0.7 (этап 3b): ноутбуки
const T14 = M("ThinkBook 14 G8 IAL"), T16 = M("ThinkBook 16 G8 IAL"), HP14 = M("ProBook 4 G1i 14"), E14 = M("ThinkPad E14 Gen 7 (Intel)");
const cl = o => JSON.parse(JSON.stringify(o));
t("Ноутбук 14\" -> 16\": диагональ критична -> не подходит", compare(T14, T16).verdict, "no");
t("Ноутбук 16\" -> 14\": не подходит", compare(T16, T14).verdict, "no");
t("Ноутбук ThinkBook 14 -> HP ProBook 14: нет TB4/SD, тяжелее -> условный", compare(T14, HP14).verdict, "conditional");
t("Ноутбук ThinkBook 14 -> ThinkPad E14: нет данных по сенсору -> условный", compare(T14, E14).verdict, "conditional");
t("Ноутбук идентичный -> полный", compare(T14, cl(T14)).verdict, "full");
(function(){ const c = cl(T14); c.specs.cpu_tier = 7; t("Ноутбук: процессор класса выше -> улучшенный", compare(T14, c).verdict, "improved"); })();
(function(){ const c = cl(T14); c.specs.cpu_tier = 3; t("Ноутбук: процессор класса ниже -> условный", compare(T14, c).verdict, "conditional"); t("Ноутбук: процессор ниже в строгом режиме -> не подходит", compare(T14, c, "strict").verdict, "no"); })();
(function(){ const c = cl(T14); c.specs.cpu_vendor = "AMD"; t("Ноутбук: другой вендор процессора -> условный", compare(T14, c).verdict, "conditional"); })();
(function(){ const c = cl(T14); c.specs.os = "Windows 11 Pro"; const r = compare(T14, c); t("Ноутбук: другая ОС -> условный, не критично", r.verdict, "conditional"); })();
(function(){ const c = cl(T14); c.specs.touch = "Да"; t("Ноутбук: у кандидата сенсор, у исходного нет -> улучшенный", compare(T14, c).verdict, "improved"); })();
(function(){ const s0 = cl(T14); s0.specs.touch = "Да"; t("Ноутбук: у исходного сенсор, у кандидата нет -> не подходит", compare(s0, T14).verdict, "no"); })();
(function(){ const c = cl(T14); c.specs.weight_kg = 1.2; const r = compare(T14, c); t("Ноутбук: легче исходного -> улучшенный", r.verdict, "improved"); })();
(function(){ const c = cl(T14); c.specs.weight_kg = 1.6; const r = compare(T14, c); t("Ноутбук: тяжелее -> условный, в тексте +", r.verdict === "conditional" && r.details.some(d => d.text.indexOf("(+0.24)") >= 0), true); })();

// --- 0.8 (этап 4): IP-камеры
const CB = M("DS-I250M(B)"), CC = M("DS-I250M(C)"), CD = M("DH-IPC-HFW1230S1-A-S5");
t("Камера (B) -> (C): больше подсветки, ничего не хуже -> улучшенный", compare(CB, CC).verdict, "improved");
t("Камера (B) -> Dahua A-S5: нет данных по microSD -> полный с пометкой", (function(){const r=compare(CB,CD);return r.verdict==="full"&&r.verdictText.includes("не все параметры известны");})(), true);
t("Камера идентичная -> полный", compare(CB, cl(CB)).verdict, "full");
(function(){ const c = cl(CB); c.specs.poe = "Нет"; t("Камера без PoE -> не подходит", compare(CB, c).verdict, "no"); })();
(function(){ const c = cl(CB); c.specs.focal_mm = 4; t("Камера 4 мм вместо 2.8 -> не подходит", compare(CB, c).verdict, "no"); })();
(function(){ const c = cl(CB); c.specs.placement = "Внутренняя"; t("Камера внутренняя вместо уличной -> не подходит", compare(CB, c).verdict, "no"); })();
(function(){ const c = cl(CB); c.specs.resolution_mp = 4; t("Камера 4 Мп вместо 2 -> улучшенный", compare(CB, c).verdict, "improved"); })();
(function(){ const c = cl(CB); c.specs.resolution_mp = 1; t("Камера 1 Мп вместо 2 -> условный", compare(CB, c).verdict, "conditional"); })();
(function(){ const c = cl(CB); c.specs.ip_rating = "IP66"; t("Камера IP66 вместо IP67 -> условный", compare(CB, c).verdict, "conditional"); })();
(function(){ const c = cl(CB); c.specs.mic = "Нет"; t("Камера без микрофона -> условный", compare(CB, c).verdict, "conditional"); })();

// --- 0.9 (этап 5): блоки питания
const A87 = M("87W USB-C Power Adapter (A1719)"), A96 = M("96W USB-C Power Adapter"), A70 = M("70W USB-C Power Adapter"), A140 = M("140W USB-C Power Adapter");
t("БП 87 Вт -> 96 Вт: больше мощность -> улучшенный", compare(A87, A96).verdict, "improved");
t("БП 87 Вт -> 140 Вт: больше мощность и напряжение -> улучшенный", compare(A87, A140).verdict, "improved");
t("БП 87 Вт -> 70 Вт: меньше мощность -> условный", compare(A87, A70).verdict, "conditional");
t("БП 87 Вт -> 70 Вт в строгом режиме -> не подходит", compare(A87, A70, "strict").verdict, "no");
t("БП 140 Вт -> 87 Вт: меньше мощность и напряжение -> условный", compare(A140, A87).verdict, "conditional");
t("БП идентичный -> полный", compare(A87, cl(A87)).verdict, "full");
(function(){ const c = cl(A87); c.specs.output_connector = "MagSafe 3"; t("БП с другим разъёмом -> не подходит", compare(A87, c).verdict, "no"); })();
(function(){ const c = cl(A96); const r = compare(A87, c); t("БП: пометка о неизвестных параметрах", r.verdictText.indexOf("не все параметры известны") >= 0 || r.summary.some(x => x.type === "unknown"), true); })();

// --- 0.10: доверие и основное расхождение
t("Доверие: обе записи от производителя -> verified", compare(M("SNR-S2989G-48TX-POE"), M("SNR-S2989G-24TX-POE")).trust, "verified");
t("Доверие: данные продавцов -> unverified", compare(M("M321R8GA0EB2-CCP"), M("M321R8GA0PB2-CCP")).trust, "unverified");
t("Доверие: демо-записи без источников -> null", compare(src, byModel("EX-24G-4S-POE")).trust === null, true);
(function(){ const r = compare(M("M321R8GA0EB2-CCP"), M("MTC40F2046S1RC72BH1")); t("Расхождение: Micron 7200/4800 -> trust=conflict и пометка", r.trust === "conflict" && r.conflicts.length === 1 && r.conflicts[0].key === "speed_mts" && r.verdictText.indexOf("источники расходятся") >= 0, true); })();
(function(){ const r = compare(T14, HP14); t("Расхождение: HP Wi-Fi попадает в результат", r.conflicts.some(c => c.key === "wifi"), true); })();
(function(){ const r = compare(CB, CC); t("Расхождение: IP67/IP66 у DS-I250M(B) попадает в результат", r.conflicts.some(c => c.key === "ip_rating"), true); })();
(function(){ const r = compare(M("SNR-S2989G-48TX-POE"), M("SNR-S2989G-48TX")); const m = r.details.filter(d => d.main); t("Основное расхождение: нет PoE -> одна подсвеченная строка poe_type", m.length === 1 && m[0].key === "poe_type", true); t("Основное расхождение есть и в блоке «Почему»", r.summary.filter(x => x.main).length >= 1, true); })();
(function(){ const r = compare(src, byModel("EX-24G-4S-POE")); const m = r.details.filter(d => d.main); t("Основное расхождение: условный аналог -> poe_budget_w", m.length === 1 && m[0].key === "poe_budget_w", true); })();
(function(){ const r = compare(M("SNR-S2989G-24TX-POE"), M("SNR-S2989G-48TX-POE")); t("Улучшенный/полный аналог -> нет подсвеченного расхождения", r.details.every(d => !d.main), true); })();

console.log("\n" + (total - fails) + " / " + total + " тестов пройдено");
process.exit(fails ? 1 : 0);
