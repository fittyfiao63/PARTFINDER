/*
 * ТЕСТОВЫЕ ДАННЫЕ.
 * Это демонстрационные записи для проверки интерфейса и алгоритма.
 * Они не являются подтверждёнными рекомендациями по замене реального оборудования.
 * В дальнейшем этот каталог будет заменён/дополнен проверенными источниками.
 */
window.PARTFINDER_CATALOG = [
  {
    id: "demo-switch-a",
    category: "network",
    brand: "Demo Networks",
    model: "PF-SW-24P-4S",
    partNumber: "PF-SW-24P-4S",
    description: "Демонстрационный управляемый PoE-коммутатор",
    specs: {
      ports_rj45: 24,
      ports_sfp: 4,
      port_speed: "1GbE",
      poe: "PoE+",
      poe_budget_w: 370,
      layer: "L2+",
      switching_capacity_gbps: 56
    }
  },
  {
    id: "demo-switch-b",
    category: "network",
    brand: "Example Systems",
    model: "EX-24G-4S-POE",
    partNumber: "EX-24G-4S-POE",
    description: "Демонстрационный управляемый PoE-коммутатор",
    specs: {
      ports_rj45: 24,
      ports_sfp: 4,
      port_speed: "1GbE",
      poe: "PoE+",
      poe_budget_w: 300,
      layer: "L2+",
      switching_capacity_gbps: 56
    }
  },
  {
    id: "demo-switch-c",
    category: "network",
    brand: "Sample Tech",
    model: "ST-48G-4X",
    partNumber: "ST-48G-4X",
    description: "Демонстрационный коммутатор без PoE",
    specs: {
      ports_rj45: 48,
      ports_sfp: 4,
      port_speed: "1GbE",
      poe: "Нет",
      poe_budget_w: 0,
      layer: "L2",
      switching_capacity_gbps: 104
    }
  },
  {
    id: "demo-ssd-a",
    category: "storage",
    brand: "Demo Storage",
    model: "PF-NVME-1T",
    partNumber: "PF-NVME-1T",
    description: "Демонстрационный NVMe SSD",
    specs: {
      capacity_gb: 1000,
      interface: "PCIe 4.0 x4",
      form_factor: "M.2 2280",
      read_mbps: 5000,
      write_mbps: 4200,
      nand: "TLC",
      tbw: 600
    }
  },
  {
    id: "demo-ssd-b",
    category: "storage",
    brand: "Example Flash",
    model: "EF-P4-1TB",
    partNumber: "EF-P4-1TB",
    description: "Демонстрационный NVMe SSD",
    specs: {
      capacity_gb: 1000,
      interface: "PCIe 4.0 x4",
      form_factor: "M.2 2280",
      read_mbps: 4800,
      write_mbps: 3900,
      nand: "TLC",
      tbw: 600
    }
  },
  {
    id: "demo-memory-a",
    category: "memory",
    brand: "Demo Memory",
    model: "PF-DDR5-32ECC",
    partNumber: "PF-DDR5-32ECC",
    description: "Демонстрационный модуль памяти",
    specs: {
      generation: "DDR5",
      capacity_gb: 32,
      speed_mts: 4800,
      ecc: "Да",
      registered: "RDIMM",
      form_factor: "DIMM"
    }
  },
  {
    id: "demo-memory-b",
    category: "memory",
    brand: "Example RAM",
    model: "ER-DDR5-32R",
    partNumber: "ER-DDR5-32R",
    description: "Демонстрационный модуль памяти",
    specs: {
      generation: "DDR5",
      capacity_gb: 32,
      speed_mts: 4800,
      ecc: "Да",
      registered: "RDIMM",
      form_factor: "DIMM"
    }
  }
];
