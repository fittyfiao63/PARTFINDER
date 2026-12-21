/* РЕАЛЬНЫЕ ЗАПИСИ (этап 1). Каждое значение взято из источника, указанного в sources.
   Чего нет в источнике — не заполнено (нет данных), ничего не додумано.
   kind: manufacturer = даташит/страница производителя; retailer = карточка продавца (не подтверждено). */
(function () {
  const V = "2026-12-21";
  const SNR = [{ kind: "manufacturer", title: "SNR S2989G Series — Datasheet (производитель)", url: "https://data.nag.wiki/SNR%20Switches/Datasheet/ENG/eng_S2989G.pdf" }];
  const SEAGATE = [{ kind: "manufacturer", title: "Seagate SkyHawk 3.5 HDD — Data Sheet DS2118.1", url: "https://blog.seagate.com/content/dam/seagate/en/content-fragments/products/datasheets/skyhawk-3-5-oem/skyhawk-3-5-hdd-DS2118-1-2208-en_US.pdf" }];
  function sw(id, model, desc, specs) {
    return { id, category: "network", subtype: "switch", brand: "SNR", model, partNumber: model, description: desc, verified: V, sources: SNR,
      specs: Object.assign({ port_speed_mbps: 1000, poe_type: "Нет", poe_budget_w: 0, layer: "L2", management: "Managed", ports_sfp: 4 }, specs) };
  }
  function hdd(id, model, gb, extra) {
    return { id, category: "storage", subtype: "hdd", brand: "Seagate", model, partNumber: model, description: "SkyHawk — HDD для систем видеонаблюдения", verified: V, sources: SEAGATE,
      specs: Object.assign({ capacity_gb: gb, interface: "SATA 6Gb/s", form_factor: '3.5"', recording: "CMR", purpose: "Видеонаблюдение", cache_mb: 256, sustained_mbps: 180, workload_tb_year: 180 }, extra) };
  }
  const RETAIL_SAMSUNG = [
    { kind: "retailer", title: "Fusion Worldwide — M321R8GA0EB2-CCP", url: "https://www.fusionww.com/shop/product/4264985/M321R8GA0EB2-CCP" },
    { kind: "retailer", title: "LambdaTek — M321R8GA0EB2-CCP", url: "https://www.lambda-tek.com/Samsung-M321R8GA0EB2-CCP-sh/B51605966" }
  ];
  const REAL = [
    // --- Коммутаторы SNR S2989G (производитель) ---
    sw("snr-48tx-poe", "SNR-S2989G-48TX-POE", "Управляемый L2 коммутатор, 48 × GbE PoE, 4 × SFP+ (1/10G); PoE 802.3af/at",
      { ports_rj45: 48, poe_type: "PoE+", poe_budget_w: 740, switching_capacity_gbps: 176, forwarding_rate_mpps: 131 }),
    sw("snr-24tx-poe", "SNR-S2989G-24TX-POE", "Управляемый L2 коммутатор, 24 × GbE PoE, 4 × SFP+ (1/10G); PoE 802.3af/at",
      { ports_rj45: 24, poe_type: "PoE+", poe_budget_w: 370, switching_capacity_gbps: 128, forwarding_rate_mpps: 95 }),
    sw("snr-48tx", "SNR-S2989G-48TX", "Управляемый L2 коммутатор, 48 × GbE, 4 × SFP+ (1/10G), без PoE",
      { ports_rj45: 48, switching_capacity_gbps: 176, forwarding_rate_mpps: 131 }),
    sw("snr-48tx-rps", "SNR-S2989G-48TX-RPS", "Управляемый L2 коммутатор, 48 × GbE, 4 × SFP+, вход резервного питания 12V DC, без PoE",
      { ports_rj45: 48, switching_capacity_gbps: 176, forwarding_rate_mpps: 131 }),
    // --- Маршрутизатор (данные продавца, неполные) ---
    { id: "mt-rb5009", category: "network", subtype: "router", brand: "MikroTik", model: "RB5009UG+S+IN", partNumber: "RB5009UG+S+IN",
      description: "Компактный маршрутизатор: 7 × GbE, 1 × 2.5GbE, 1 × SFP+ (1G/10G). Пропускная способность в источниках не найдена.",
      verified: V, specs: { interfaces: ["RJ45 1G", "RJ45 2.5G", "SFP+ 10G"] },
      sources: [{ kind: "retailer", title: "PB Tech — RB5009UG+S+IN", url: "https://pbtech.com/product/NETMKT1391/MikroTik-RB5009UGSIN-Ultimate-Heavy-Duty-Home-Rout" },
                { kind: "community", title: "OpenWrt — RB5009UG+S+IN", url: "https://openwrt.org/toh/mikrotik/rb5009ug_s_in?s%5B%5D=18" }] },
    // --- HDD Seagate SkyHawk (производитель) ---
    hdd("sg-st8000vx009", "ST8000VX009", 8000, {}),
    hdd("sg-st6000vx008", "ST6000VX008", 6000, {}),
    hdd("sg-st4000vx015", "ST4000VX015", 4000, {}),
    // --- Серверная память Samsung (данные продавцов) ---
    { id: "sam-eb2", category: "memory", brand: "Samsung", model: "M321R8GA0EB2-CCP", partNumber: "M321R8GA0EB2-CCP",
      description: "64 ГБ DDR5-6400 ECC RDIMM, 2Rx4, 1.1 В", verified: V, sources: RETAIL_SAMSUNG,
      specs: { generation: "DDR5", capacity_gb: 64, speed_mts: 6400, ecc: "Да", registered: "RDIMM", form_factor: "DIMM", rank_org: "2Rx4", voltage_v: 1.1 } },
    { id: "sam-pb2", category: "memory", brand: "Samsung", model: "M321R8GA0PB2-CCP", partNumber: "M321R8GA0PB2-CCP",
      description: "64 ГБ DDR5-6400 ECC RDIMM, 1.1 В; организация рангов в источниках не указана", verified: V,
      sources: [{ kind: "retailer", title: "Newegg — M321R8GA0PB2-CCP", url: "https://www.newegg.com/p/2RC-0034-00DH6" }],
      specs: { generation: "DDR5", capacity_gb: 64, speed_mts: 6400, ecc: "Да", registered: "RDIMM", form_factor: "DIMM", voltage_v: 1.1 } }
    ,
    { id: "mic-2047", category: "memory", brand: "Micron", model: "MTC40F2047S1RC64BB1", partNumber: "MTC40F2047S1RC64BB1",
      description: "128 ГБ DDR5-6400 ECC RDIMM, 2Rx4, 1.1 В. У продавцов встречаются варианты парт-номера с суффиксами R и T, чем они отличаются — не выяснено.",
      verified: V, specs: { generation: "DDR5", capacity_gb: 128, speed_mts: 6400, ecc: "Да", registered: "RDIMM", form_factor: "DIMM", rank_org: "2Rx4", voltage_v: 1.1 },
      sources: [{ kind: "retailer", title: "Fusion Worldwide — MTC40F2047S1RC64BB1", url: "https://www.fusionww.com/shop/product/4269946/MTC40F2047S1RC64BB1" },
                { kind: "retailer", title: "Compute and More — MTC40F2047S1RC64BB1", url: "https://computeandmore.com/en/products/micron-mtc40f2047s1rc64bb1-128gb-1x128gb-6400mhz-ecc-ecc" }] },
    { id: "mic-2046", category: "memory", brand: "Micron", model: "MTC40F2046S1RC72BH1", partNumber: "MTC40F2046S1RC72BH1",
      description: "64 ГБ DDR5 ECC RDIMM, 2Rx4, 1.1 В. Источники расходятся по скорости: Express Computer Systems указывает 7200 MT/s (это совпадает с кодом RC72 в парт-номере), DigiKey — 4800 MT/s. В записи принято 7200, требуется проверка по даташиту Micron.",
      verified: V, specs: { generation: "DDR5", capacity_gb: 64, speed_mts: 7200, ecc: "Да", registered: "RDIMM", form_factor: "DIMM", rank_org: "2Rx4", voltage_v: 1.1 },
      sources: [{ kind: "retailer", title: "Express Computer Systems — MTC40F2046S1RC72BH1", url: "https://expresscomputersystems.com/collections/all/products/mtc40f2046s1rc72bh1" },
                { kind: "retailer", title: "DigiKey — MTC40F2046S1RC72BH1 (указана скорость 4800)", url: "https://www.digikey.co.uk/en/products/detail/micron-technology-inc/MTC40F2046S1RC72BH1/29305939" }] }
  ];
  window.PARTFINDER_CATALOG = (window.PARTFINDER_CATALOG || []).concat(REAL);
})();
