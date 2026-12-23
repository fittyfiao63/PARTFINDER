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
  function mon(id, brand, model, pn, desc, specs, sources) {
    return { id, category: "monitor", brand, model, partNumber: pn, description: desc, verified: V, sources, specs };
  }
  function lap(id, brand, model, pn, desc, specs, sources) {
    return { id, category: "laptop", brand, model, partNumber: pn, description: desc, verified: V, sources, specs };
  }
  function cam(id, brand, model, pn, desc, specs, sources) {
    return { id, category: "camera", brand, model, partNumber: pn, description: desc, verified: V, sources, specs };
  }
  function chg(id, brand, model, pn, desc, specs, sources) {
    return { id, category: "charger", brand, model, partNumber: pn, description: desc, verified: V, sources, specs };
  }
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
    ,
    // --- Мониторы (этап 3a) ---
    mon("msi-mp275qpdg", "MSI", "PRO MP275QPDG", "9S6-3PC8CM-005",
      "27\" QHD IPS 100 Гц, USB-C (до 98 Вт), 2×HDMI, DP, веб-камера, USB-хаб, LAN, колонки",
      { diagonal_in: 27, touch: "Нет", video_inputs: ["HDMI", "DisplayPort", "USB-C"], resolution: "2560x1440", panel_type: "IPS", refresh_hz: 100, usbc_pd_w: 98, webcam: "Да", lan: "Да", speakers: "Да", ergonomics: ["Наклон", "Поворот", "Высота", "Pivot"] },
      [{ kind: "retailer", title: "Ф-Центр — MSI PRO MP275QPDG", url: "https://fcenter.ru/product/goods/167366-Monitor_27_0_MSI_PRO_MP275QPDG_9S6_3PC8CM_005_2560x1440_IPS_chernyj" },
       { kind: "retailer", title: "Apltech — MSI PRO MP275QPDG", url: "https://www.apltech.ru/tovar/556776/msi-pro-mp275qpdg-9s6-3pc8cm-005" }]),
    mon("irbis-ism27fidt", "IRBIS", "SmartView ISM27FIDT", "ISM27FIDT",
      "27\" сенсорный монитор Full HD IPS 75 Гц, VGA/HDMI/DP, USB, колонки, регулировка подставки",
      { diagonal_in: 27, touch: "Да", video_inputs: ["VGA", "HDMI", "DisplayPort"], resolution: "1920x1080", panel_type: "IPS", refresh_hz: 75, usbc_pd_w: 0, speakers: "Да", ergonomics: ["Наклон", "Поворот", "Высота", "Pivot"] },
      [{ kind: "retailer", title: "RITM-IT — IRBIS ISM27FIDT", url: "https://www.ritm-it.ru/mnt/irbis/monitori-professionalnie-paneli-92855/25-32-105788/ISM27FIDT-458980.htm" },
       { kind: "retailer", title: "NIX — IRBIS ISM27FIDT", url: "https://www.nix.ru/autocatalog/lcd_other/27-ZHK-monitor-IRBIS-SmartView-ISM27FIDT-s-povorotom-ekrana-Touch-LCD-1920x1080-D-Sub-HDMI-DP_754469.html" }]),
    mon("dell-p2726dev", "Dell", "Pro P2726DEV", "P2726DEV",
      "27\" QHD IPS 100 Гц, USB-C 90 Вт, RJ-45 1GbE, веб-камера. Полный список видеовходов в источнике не найден.",
      { diagonal_in: 27, touch: "Нет", resolution: "2560x1440", panel_type: "IPS", refresh_hz: 100, usbc_pd_w: 90, webcam: "Да", lan: "Да" },
      [{ kind: "manufacturer", title: "Dell — Pro P 27 USB-C Hub Webcam Monitor P2726DEV", url: "https://www.dell.com/en-us/shop/-/apd/-/p2726dev/HGJFX" }], "manufacturer"),
    mon("philips-276b1", "Philips", "276B1", "276B1/01",
      "27\" QHD, USB-C 90 Вт, RJ-45, DP 1.4 + 2×HDMI 1.4. Тип матрицы и веб-камера в источнике не указаны.",
      { diagonal_in: 27, touch: "Нет", video_inputs: ["DisplayPort", "HDMI", "USB-C"], resolution: "2560x1440", refresh_hz: 75, usbc_pd_w: 90, lan: "Да" },
      [{ kind: "manufacturer", title: "Philips — 276B1/01", url: "https://www.philips.ru/c-p/276B1_01/monitor-lcd-monitor-with-usb-c-docking" }]),
    mon("iiyama-xub2797qsn", "iiyama", "ProLite XUB2797QSN-B2", "XUB2797QSN-B2",
      "27\" QHD IPS 100 Гц, USB-C док (PD 65 Вт, LAN), HDMI, DP",
      { diagonal_in: 27, touch: "Нет", video_inputs: ["HDMI", "DisplayPort", "USB-C"], resolution: "2560x1440", panel_type: "IPS", refresh_hz: 100, usbc_pd_w: 65, lan: "Да" },
      [{ kind: "manufacturer", title: "iiyama — ProLite XUB2797QSN-B2 (даташит)", url: "https://iiyama.com/pdf/Product/1334/by_ru.pdf" }]),
    mon("asus-va27acfsn", "ASUS", "VA27ACFSN", "VA27ACFSN",
      "27\" QHD IPS 100 Гц, USB-C док, HDMI, DP, RJ-45, стереодинамики. Мощность USB-C в источнике не указана.",
      { diagonal_in: 27, touch: "Нет", video_inputs: ["HDMI", "USB-C", "DisplayPort"], resolution: "2560x1440", panel_type: "IPS", refresh_hz: 100, lan: "Да", speakers: "Да" },
      [{ kind: "manufacturer", title: "ASUS — VA27ACFSN", url: "https://www.asus.com/ru/displays-desktops/monitors/business/va27acfsn/" }])
    ,
    // --- Ноутбуки (этап 3b) ---
    lap("lenovo-tb14-g8", "Lenovo", "ThinkBook 14 G8 IAL", "21SJ002AGQ",
      "14\" WUXGA IPS, Core Ultra 5 225U, 16 ГБ DDR5-5600, SSD 512 ГБ, 45 Вт·ч, без ОС",
      { diagonal_in: 14, touch: "Нет", cpu_tier: 5, cpu_vendor: "Intel", ram_gb: 16, ram_type: "DDR5", ssd_gb: 512, resolution: "1920x1200", panel_type: "IPS", weight_kg: 1.36, battery_wh: 45, charger_w: 65, ports: ["USB-A", "USB-C", "Thunderbolt 4", "HDMI", "RJ-45", "3.5mm", "SD"], wifi: "Wi-Fi 6E", camera: "FHD 1080p", fingerprint: "Да", keyboard: "РУС", os: "Без ОС" },
      [{ kind: "manufacturer", title: "Lenovo PSREF — 21SJ002AGQ", url: "https://psref.lenovo.com/Detail/2691?M=21SJ002AGQ" },
       { kind: "retailer", title: "NIX — 21SJ002AGQ", url: "https://www.nix.ru/autocatalog/notebook_lenovo/21SJ002AGQ-Noutbuk-Lenovo-Thinkbook-14-G8-IAL-Core-Ultra-5-225U-16Gb-SSD512Gb-Intel-Graphics-14-IPS-WUXGA-1920x1200_917625.html" },
       { kind: "retailer", title: "Регард — 21SJ002AGQ (порты)", url: "https://www.regard.ru/product/748892/noutbuk-lenovo-thinkbook-14-g8-ial-21sj002agq" }]),
    lap("lenovo-tb16-g8", "Lenovo", "ThinkBook 16 G8 IAL", "21SK0027GQ",
      "16\" WUXGA IPS, Core Ultra 5 225U, 16 ГБ DDR5-5600, SSD 512 ГБ, 45 Вт·ч, без ОС. Вес 1,7 кг указан для серии (от).",
      { diagonal_in: 16, touch: "Нет", cpu_tier: 5, cpu_vendor: "Intel", ram_gb: 16, ram_type: "DDR5", ssd_gb: 512, resolution: "1920x1200", panel_type: "IPS", weight_kg: 1.7, battery_wh: 45, charger_w: 65, ports: ["USB-A", "USB-C", "Thunderbolt 4", "HDMI", "RJ-45", "3.5mm", "SD"], wifi: "Wi-Fi 6E", camera: "FHD 1080p", os: "Без ОС" },
      [{ kind: "manufacturer", title: "Lenovo PSREF — ThinkBook 16 G8 IAL (серия)", url: "https://psref.lenovo.com/Product/ThinkBook/ThinkBook_16_G8_IAL" },
       { kind: "retailer", title: "Netshopping — 21SK0027GQ", url: "https://netshopping.ru/product/noutbuk-lenovo-thinkbook-16-g8-ial-16-wuxga-1920x1200ips-300n-ultra-5-225u-1x16gb-ddr5-5600-51/" },
       { kind: "retailer", title: "i-ven — 21SK0027GQ", url: "https://i-ven.by/p/Noutbuk-Lenovo-ThinkBook-16-G8-IAL-21SK0027GQ--16-IPS--Core-Ultra-5-225U--16Gb--512SSD--Grey_206193" }]),
    lap("hp-probook-4-g1i-14", "HP", "ProBook 4 G1i 14", "ProBook 4 G1i 14 Ultra 5 225U",
      "14\" WUXGA IPS 300 нит, Core Ultra 5 225U, 16 ГБ DDR5-5600, SSD 512 ГБ, 56 Вт·ч, адаптер 45 Вт. ОС зависит от комплектации (Windows 11 Pro или FreeDOS), в записи не указана. По Wi-Fi один продавец пишет Wi-Fi 7, остальные — Wi-Fi 6E; принято 6E.",
      { diagonal_in: 14, touch: "Нет", cpu_tier: 5, cpu_vendor: "Intel", ram_gb: 16, ram_type: "DDR5", ssd_gb: 512, resolution: "1920x1200", panel_type: "IPS", weight_kg: 1.39, battery_wh: 56, charger_w: 45, ports: ["USB-A", "USB-C", "HDMI", "RJ-45", "3.5mm"], wifi: "Wi-Fi 6E" },
      [{ kind: "retailer", title: "Techno-Rezef — HP ProBook 4 G1i 14", url: "https://techno-rezef.com/en/products/probook-4-g1i-14-ultra-5-225u-14-16gb-512gb-dos-4y" },
       { kind: "retailer", title: "TechOutlet — HP ProBook 4 G1i 14", url: "https://www.techoutlet.eu/en/hp-probook-4-g1i-14-u5-225u-16gb-512gb-w11p-ad2q4et-abh.html" },
       { kind: "retailer", title: "Kelaptop — HP ProBook 4 G1i 14", url: "https://kelaptop.com/en/hp-probook-4-p4g1i14-u5-225u-14-16gb-512-nl-ad2q4et-abh" }]),
    lap("lenovo-e14-g7", "Lenovo", "ThinkPad E14 Gen 7 (Intel)", "21SX004UFW",
      "Core Ultra 5 225U, 16 ГБ DDR5-5600, 64 Вт·ч, камера FHD с шторкой. Экран, SSD, порты и сенсор для этой конфигурации в источнике не получены.",
      { diagonal_in: 14, cpu_tier: 5, cpu_vendor: "Intel", ram_gb: 16, ram_type: "DDR5", weight_kg: 1.34, battery_wh: 64, charger_w: 65, camera: "FHD 1080p" },
      [{ kind: "manufacturer", title: "Lenovo PSREF — ThinkPad E14 Gen 7, 21SX004UFW", url: "https://psref.lenovo.com/Detail/ThinkPad_E14_Gen_7_Intel?M=21SX004UFW" }])
    ,
    // --- IP-камеры (этап 4) ---
    cam("hiwatch-i250mb", "HiWatch (Hikvision)", "DS-I250M(B)", "DS-I250M(B) (2.8 mm)",
      "2 Мп уличная цилиндрическая IP-камера, 2.8 мм, ИК 30 м, микрофон, microSD до 256 ГБ. СНЯТА С ПРОДАЖИ (магазины помечают как устаревшую). Источники расходятся по IP-защите: большинство пишет IP67, один магазин IP66; принято IP67.",
      { form_factor: "Цилиндрическая", placement: "Уличная", resolution_mp: 2, focal_mm: 2.8, poe: "Да", ip_rating: "IP67", ir_range_m: 30, mic: "Да", microsd: "Да", illumination: ["ИК"], codecs: ["H.264", "H.265"], dc12: "Да" },
      [{ kind: "retailer", title: "NetworkTelecom — DS-I250M(B) 2.8 mm (спецификация)", url: "https://networktelecom.ru/cat/product5086/" },
       { kind: "retailer", title: "Hikvision Azerbaijan — DS-I250M(B)", url: "https://hikvision.co.az/ru/catalog/camera/hiwatch-ds-i250mb-2-8mm/" },
       { kind: "retailer", title: "Navigator — DS-I250M(B) (снят с продажи)", url: "https://www.navigatorgrp.ru/hardware/1685/2724/" }]),
    cam("hiwatch-i250mc", "HiWatch (Hikvision)", "DS-I250M(C)", "DS-I250M(C) (2.8mm)",
      "Преемник DS-I250M(B): 2 Мп, 2.8 мм, гибридная подсветка (ИК 30 м + белый свет 20 м), микрофон, microSD до 256 ГБ, IP67, PoE. Кодеки и питание 12 В в источниках не найдены.",
      { form_factor: "Цилиндрическая", placement: "Уличная", resolution_mp: 2, focal_mm: 2.8, poe: "Да", ip_rating: "IP67", ir_range_m: 30, mic: "Да", microsd: "Да", illumination: ["ИК", "Белый свет"] },
      [{ kind: "retailer", title: "DELC — DS-I250M(C) 2.8mm", url: "https://delc.ru/bezopasnost/videonablyudenie/kamery-videonablyudeniya/ip-kamery/hiwatch-ds-i250mc28mm-2mp-ulichnaya-cilindricheskaya-ip-kamera" },
       { kind: "retailer", title: "Atlantis — DS-I250M(C) 2.8mm", url: "https://atlantisgr.ooo/catalog/cctv-cameras/ip-cameras/tproduct/943006034452-ulichnaya-ip-kamera-hiwatch-ds-i250mc-28" }]),
    cam("dahua-hfw1230s1-a-s5", "Dahua", "DH-IPC-HFW1230S1-A-S5", "DH-IPC-HFW1230S1-A-S5",
      "2 Мп IP-камера bullet, 2.8 мм, ИК 30 м, микрофон, PoE 802.3af / DC 12 В, IP67. Наличие слота microSD в источниках не найдено.",
      { form_factor: "Цилиндрическая", placement: "Уличная", resolution_mp: 2, focal_mm: 2.8, poe: "Да", ip_rating: "IP67", ir_range_m: 30, mic: "Да", illumination: ["ИК"], codecs: ["H.264", "H.265"], dc12: "Да" },
      [{ kind: "retailer", title: "Dealayo — DH-IPC-HFW1230S1-A-S5", url: "https://dealayo.com/catalog/product/view/id/61194/s/dahua-dh-ipc-hfw1230s1-a-s5-2mp-entry-ir-fixed-focal-bullet-network-camera/category/719/" },
       { kind: "retailer", title: "Multitech — DH-IPC-HFW1230S1-A-S5", url: "https://multitech.com.bd/product/dahua-dh-ipc-hfw1230s1-a-s5-2mp-bullet-ip-camera" }])
    ,
    // --- Блоки питания (этап 5) ---
    chg("apple-87w", "Apple", "87W USB-C Power Adapter (A1719)", "MNF82Z/A",
      "Блок питания USB-C 87 Вт для MacBook Pro 15\"; выход до 20.2 В / 4.3 А.",
      { output_connector: "USB-C", power_w: 87, usb_ports: 1, max_voltage_v: 20.2 },
      [{ kind: "retailer", title: "WhiteByte — Apple MNF82Z/A", url: "https://whitebyte.ru/shop/product/apple-mnf82z-a-44000005604/" },
       { kind: "retailer", title: "Redcorp — Apple 87W USB-C Power Adapter MNF82Z/A", url: "https://www.redcorp.com/en/product/notebook-tablet-pc-e-book-power-adapters-chargers/apple/apple-87w-usb-c-power-adapter-mnf82za/0320u720" }]),
    chg("apple-96w", "Apple", "96W USB-C Power Adapter", "MW2L3AM/A",
      "Блок питания USB-C 96 Вт (по списку Apple: 14\" MacBook Pro, 16\" 2019). Региональный суффикс парт-номера может отличаться. Напряжение и стандарт PD в источниках не найдены.",
      { output_connector: "USB-C", power_w: 96, usb_ports: 1 },
      [{ kind: "community", title: "ProTech Verdict — MacBook charger by model", url: "https://www.protechverdict.com/macbook-charger-by-model/" },
       { kind: "community", title: "Power Adapter — Apple adapters compared", url: "https://poweradapter.net/apple/" }]),
    chg("apple-70w", "Apple", "70W USB-C Power Adapter", "MKFP4AM/A",
      "Блок питания USB-C 70 Вт (MacBook Air 2022 и новее, 14\" MacBook Pro). Региональный суффикс парт-номера может отличаться.",
      { output_connector: "USB-C", power_w: 70, usb_ports: 1 },
      [{ kind: "community", title: "ProTech Verdict — MacBook charger by model", url: "https://www.protechverdict.com/macbook-charger-by-model/" },
       { kind: "community", title: "Power Adapter — Apple adapters compared", url: "https://poweradapter.net/apple/" }]),
    chg("apple-140w", "Apple", "140W USB-C Power Adapter", "MKFQ4AM/A",
      "Блок питания USB-C 140 Вт, USB PD 3.1 (28 В), для 16\" MacBook Pro. Региональный суффикс парт-номера может отличаться.",
      { output_connector: "USB-C", power_w: 140, usb_ports: 1, max_voltage_v: 28, pd_standard: "USB PD 3.1" },
      [{ kind: "community", title: "Power Adapter — Apple adapters compared", url: "https://poweradapter.net/apple/" },
       { kind: "community", title: "Apple Charger Guide (спецификации)", url: "https://www.wjwsy.com/apple-charger-specifications-guide/" }])
  ];
  const byId = id => REAL.find(r => r.id === id);
  byId("mic-2046").conflicts = [{ key: "speed_mts", note: "Express Computer Systems: 7200 MT/s; DigiKey: 4800 MT/s" }];
  byId("hp-probook-4-g1i-14").conflicts = [{ key: "wifi", note: "один продавец указывает Wi-Fi 7, остальные — Wi-Fi 6E" }];
  byId("hiwatch-i250mb").conflicts = [{ key: "ip_rating", note: "большинство источников: IP67, один магазин: IP66" }];
  byId("lenovo-tb14-g8").aliases = ["Lenovo ThinkBook 14 G8 IAL Ultra 5 225U/16GB/512GB", "ThinkBook 14 G8"];
  byId("lenovo-tb16-g8").aliases = ["Lenovo ThinkBook 16 G8 IAL Ultra 5 225U/16GB/512GB", "ThinkBook 16 G8"];
  window.PARTFINDER_CATALOG = (window.PARTFINDER_CATALOG || []).concat(REAL);
})();
