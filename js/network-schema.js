/* PARTFINDER 0.3: schemas for six network equipment subtypes. */
(function () {
  const schemas = {
    switch: {
      label: "Коммутатор",
      fields: [
        ["ports_rj45", "Количество RJ45-портов", "higher", "critical"],
        ["ports_sfp", "Количество SFP-портов", "higher", "important"],
        ["port_speed_mbps", "Скорость портов, Мбит/с", "higher", "critical"],
        ["poe_type", "Стандарт PoE", ["Нет", "PoE", "PoE+", "PoE++"], "critical"],
        ["poe_budget_w", "PoE-бюджет, Вт", "higher", "critical"],
        ["layer", "Уровень L2/L3", ["L2", "L2+", "L3"], "important"],
        ["switching_capacity_gbps", "Коммутационная ёмкость, Гбит/с", "higher", "important"],
        ["forwarding_rate_mpps", "Скорость пересылки, Mpps", "higher", "important"],
        ["management", "Управление", ["Unmanaged", "Smart", "Managed"], "important"]
      ]
    },
    router: {
      label: "Маршрутизатор",
      fields: [
        ["wan_ports", "WAN-порты", "higher", "important"],
        ["lan_ports", "LAN-порты", "higher", "important"],
        ["port_speed_mbps", "Скорость портов, Мбит/с", "higher", "critical"],
        ["throughput_mbps", "Пропускная способность, Мбит/с", "higher", "critical"],
        ["vpn_throughput_mbps", "VPN-пропускная способность, Мбит/с", "higher", "important"],
        ["routing_protocols", "Протоколы маршрутизации", "set", "important"],
        ["interfaces", "Интерфейсы", "set", "critical"],
        ["form_factor", "Исполнение", "enum", "important"]
      ]
    },
    nic: {
      label: "Сетевая карта",
      fields: [
        ["ports", "Количество портов", "higher", "important"],
        ["port_speed_mbps", "Скорость порта, Мбит/с", "higher", "critical"],
        ["interface", "Интерфейс подключения", "enum", "critical"],
        ["connector", "Разъём", "enum", "critical"],
        ["media", "Тип среды", "enum", "critical"],
        ["offloads", "Аппаратные функции", "set", "important"],
        ["bracket", "Планка", "enum", "important"]
      ]
    },
    transceiver: {
      label: "Трансивер / SFP",
      fields: [
        ["form_factor", "Форм-фактор", "enum", "critical"],
        ["data_rate_mbps", "Скорость передачи, Мбит/с", "enum", "critical"],
        ["fiber_type", "Тип волокна", "enum", "critical"],
        ["wavelength_nm", "Длина волны, нм", "enum", "critical"],
        ["reach_km", "Дальность, км", "higher", "important"],
        ["connector", "Оптический разъём", "enum", "critical"],
        ["duplex", "Дуплекс", "enum", "important"],
        ["coding", "Кодировка / стандарт", "set", "important"],
        ["compatibility", "Совместимость с оборудованием", "set", "critical"]
      ]
    },
    cable: {
      label: "Кабель / патч-корд",
      fields: [
        ["medium", "Среда передачи", "enum", "critical"],
        ["connector_a", "Разъём A", "enum", "critical"],
        ["connector_b", "Разъём B", "enum", "critical"],
        ["length_m", "Длина, м", "enum", "important"],
        ["category", "Категория кабеля", "enum", "important"],
        ["fiber_type", "Тип волокна", "enum", "critical"],
        ["polarity", "Полярность", "enum", "important"],
        ["shielding", "Экранирование", "enum", "important"]
      ]
    },
    adapter: {
      label: "Сетевой адаптер",
      fields: [
        ["interface", "Интерфейс подключения", "enum", "critical"],
        ["connector", "Разъём", "enum", "critical"],
        ["port_speed_mbps", "Скорость порта, Мбит/с", "higher", "critical"],
        ["media", "Тип среды", "enum", "critical"],
        ["ports", "Количество портов", "higher", "important"],
        ["power_delivery", "Питание / PoE", "enum", "important"],
        ["supported_standards", "Поддерживаемые стандарты", "set", "important"]
      ]
    }
  };
  window.PARTFINDER_NETWORK_SCHEMA = schemas;
})();