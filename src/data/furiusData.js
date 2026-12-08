// ============================================================================
// BANCO DE DADOS OFICIAL — BARCOS FÚRIUS (GOIÂNIA - GO) + MODELAGEM FORMA 3D
// ============================================================================

export const BOAT_MODELS = [
  {
    id: 'makinus-630',
    name: 'FURIUS MAKINUS 630',
    badge: 'ÍCONE OFICIAL FURIUS',
    tagline: 'A lancha multi-missão consagrada da Furius: 7 paióis vedados, bases de pesca usinadas e navegação seca.',
    category: 'Lancha Performance',
    stockStatus: 'PRONTA RESERVA • 02 SLOTS',
    basePrice: 228000,
    specSummary: '6.3m • Até 200 HP Mercury • 470 kg',
    image: '/renders/makinus-630.jpg',
    glbPath: '/models/makinus-630.glb',
    blueprintPath: '/blueprints/makinus-630.svg',
    hullProfile: {
      transomZ: -2.90,
      lengthScale: 1.0,
      beamScale: 1.0,
      consoleStyle: 'dual',
      defaultColor: 'furius',
      defaultMotor: 'm200',
      maxKnotsNumeric: 65,
    },
    specs: {
      length: '6,30 m',
      beam: '2,38 m',
      draft: '0,30 m',
      dryWeight: '470 kg',
      fuelCapacity: '150 L',
      maxPower: '200 HP',
      passengers: '06 pessoas',
      hullMaterial: 'Alumínio Naval 5052-H34 (4.0mm)',
      topSpeed: '65 nós',
    },
    telemetry: {
      speed: 88,
      planing: 95,
      stability: 94,
      range: 91,
    },
    standardEquipment: [
      'Casco Makinus 630 em liga naval 5052-H34 soldada 100% em TIG',
      '07 tampas embutidas com canaleta anti-vibração e travas Perko em inox',
      'Bases e furos usinados 3/4" em inox para bancos giratórios na proa e popa',
      'Console duplo ergonômico com para-brisas fumê curvos e bancos concha vazados',
      'Viveiro duplo aerado de 110L com divisória e flauta de recirculação automática',
      'Bandeja embutida na proa para pedal de motor elétrico GPS',
    ],
  },
  {
    id: 'falcus-z570',
    name: 'FURIUS FALCUS Z-570',
    badge: 'LINHA OFICIAL FALCUS',
    tagline: 'Projeto aerodinâmico de alto rendimento da Furius: console single, amplas caixas de varas e arrancada imediata.',
    category: 'Bass Boat',
    stockStatus: 'ENTREGA RÁPIDA • LOTE ATIVO',
    basePrice: 189000,
    specSummary: '5.7m • Até 150 HP Mercury • 395 kg',
    image: '/renders/furius-s5.jpg',
    glbPath: '/models/falcus-z570.glb',
    blueprintPath: '/blueprints/falcus-z570.svg',
    hullProfile: {
      transomZ: -2.62,
      lengthScale: 0.91,
      beamScale: 0.92,
      consoleStyle: 'single',
      defaultColor: 'stealth',
      defaultMotor: 'm115',
      maxKnotsNumeric: 58,
    },
    specs: {
      length: '5,70 m',
      beam: '2,18 m',
      draft: '0,27 m',
      dryWeight: '395 kg',
      fuelCapacity: '110 L',
      maxPower: '150 HP',
      passengers: '05 pessoas',
      hullMaterial: 'Alumínio Naval 5052-H34 (3.5mm)',
      topSpeed: '58 nós',
    },
    telemetry: {
      speed: 84,
      planing: 98,
      stability: 91,
      range: 88,
    },
    standardEquipment: [
      'Plataforma de proa estendida com tampas reforçadas e dobradiças contínuas em inox',
      'Console single lateral estibordo liberando corredor longo para varas até 7\'6"',
      'Bases de encaixe rápido 3/4" (furos dos bancos) nas plataformas de arremesso',
      'Viveiro aerado isolado termicamente com temporizador automático',
      'Bancos concha anatômicos com recortes esportivos de ventilação',
    ],
  },
  {
    id: 'brabus-600',
    name: 'FURIUS BRABUS 600',
    badge: 'CONSAGRADO NO ARAGUAIA',
    tagline: 'Alumínio pesado de alta borda projetado pela Furius para dominar torneios, rios largos e águas agitadas.',
    category: 'Pesca Esportiva',
    stockStatus: 'PRONTA RESERVA • MAIS VENDIDO',
    basePrice: 215000,
    specSummary: '6.0m • Até 200 HP Mercury • 455 kg',
    image: '/renders/furius-x1.jpg',
    glbPath: '/models/brabus-600.glb',
    blueprintPath: '/blueprints/brabus-600.svg',
    hullProfile: {
      transomZ: -2.75,
      lengthScale: 0.96,
      beamScale: 0.98,
      consoleStyle: 'dual',
      defaultColor: 'obsidian',
      defaultMotor: 'm200',
      maxKnotsNumeric: 63,
    },
    specs: {
      length: '6,00 m',
      beam: '2,32 m',
      draft: '0,29 m',
      dryWeight: '455 kg',
      fuelCapacity: '135 L',
      maxPower: '200 HP',
      passengers: '06 pessoas',
      hullMaterial: 'Alumínio Naval Pesado 5052-H34 (4.0mm)',
      topSpeed: '63 nós',
    },
    telemetry: {
      speed: 87,
      planing: 94,
      stability: 97,
      range: 92,
    },
    standardEquipment: [
      'Casco Brabus 600 de borda elevada e cavernamento reforçado para rios e represas',
      '04 bases usinadas em inox (furos dos bancos) permitindo até 3 pescadores arremessando',
      'Guarda-mancebo tático em tubo inox integrado na proa',
      'Paióis secos vedados com borracha náutica e puxadores slam-latch embutidos',
      'Sistema duplo de viveiros e bombas de porão 1100 GPH redundantes',
    ],
  },
  {
    id: 'furius-v8',
    name: 'FURIUS V8 APEX 710',
    badge: 'HIDRODINÂMICA EXTREMA',
    tagline: 'Projetada em CFD para cortar grandes represas e mar aberto com cockpit de 4 poltronas concha.',
    category: 'Performance',
    stockStatus: 'SOB ENCOMENDA • 35 DIAS',
    basePrice: 389000,
    specSummary: '7.1m • Até 300 HP Racing • 640 kg',
    image: '/renders/furius-v8.jpg',
    glbPath: '/models/furius-v8.glb',
    blueprintPath: '/blueprints/furius-v8.svg',
    hullProfile: {
      transomZ: -3.15,
      lengthScale: 1.09,
      beamScale: 1.06,
      consoleStyle: 'offshore',
      defaultColor: 'graphite',
      defaultMotor: 'm300',
      maxKnotsNumeric: 79,
    },
    specs: {
      length: '7,10 m',
      beam: '2,50 m',
      draft: '0,38 m',
      dryWeight: '640 kg',
      fuelCapacity: '220 L',
      maxPower: '300 HP',
      passengers: '07 pessoas',
      hullMaterial: 'Alumínio Naval Reforçado (4.5mm)',
      topSpeed: '79 nós',
    },
    telemetry: {
      speed: 96,
      planing: 91,
      stability: 96,
      range: 94,
    },
    standardEquipment: [
      'Longarinas estruturais soldadas em TIG contínuo e tanque central 220L com quebra-ondas',
      '04 bancos concha anatômicos vazados com amortecimento progressivo',
      'Para-brisa integral offshore fumê de ponta a ponta',
      'Flaps hidráulicos em inox na popa + Jack Plate hidráulico de 10" de série',
      'Tampas de paióis assistidas por pistões a gás em aço inox',
    ],
  },
  {
    id: 'furius-gt',
    name: 'FURIUS GT-R 750',
    badge: 'EDIÇÃO NUMERADA FLAGSHIP',
    tagline: 'O ápice da engenharia naval brasileira. Liga aeroespacial 5.0mm, tomadas de ar laterais e 88 nós.',
    category: 'Performance',
    stockStatus: 'SÉRIE LIMITADA • 03 UNID/ANO',
    basePrice: 495000,
    specSummary: '7.5m • Até 400 HP V10 • 710 kg',
    image: '/renders/furius-gtr.jpg',
    glbPath: '/models/furius-gtr.glb',
    blueprintPath: '/blueprints/furius-gtr.svg',
    hullProfile: {
      transomZ: -3.30,
      lengthScale: 1.15,
      beamScale: 1.10,
      consoleStyle: 'offshore',
      defaultColor: 'silver',
      defaultMotor: 'm400',
      maxKnotsNumeric: 88,
    },
    specs: {
      length: '7,50 m',
      beam: '2,58 m',
      draft: '0,40 m',
      dryWeight: '710 kg',
      fuelCapacity: '280 L',
      maxPower: '400 HP',
      passengers: '08 pessoas',
      hullMaterial: 'Liga Naval Aeroespacial (5.0mm)',
      topSpeed: '88 nós',
    },
    telemetry: {
      speed: 100,
      planing: 95,
      stability: 98,
      range: 96,
    },
    standardEquipment: [
      'Casco facetado aeroespacial com entradas de ar laterais esculpidas em B-Rep CAD',
      'Pintura eletrostática microtexturizada + 07 tampas usinadas com fechos inox',
      'Flaps hidráulicos de trimagem rápida + Painel Glass Cockpit duplo 16"',
      '04 poltronas concha Furius Racing com passadores vazados e bases de pesca proa/popa',
      'Placa numerada em titânio gravada a laser Furius Barcos Goiânia',
    ],
  },
];

export const HULL_COLORS = [
  { id: 'furius',   name: 'Roxo Furius Oficial',    hex: '#581082', accent: '#FFFFFF', metalness: 0.64, roughness: 0.16, clearcoat: 1.0,  price: 0 },
  { id: 'violet',   name: 'Violeta Elétrico Radical',hex:'#7C3AED', accent: '#FFFFFF', metalness: 0.68, roughness: 0.14, clearcoat: 1.0,  price: 6800 },
  { id: 'obsidian', name: 'Preto Puro Furius',      hex: '#09080D', accent: '#A855F7', metalness: 0.62, roughness: 0.34, clearcoat: 0.55, price: 0 },
  { id: 'stealth',  name: 'Cinza Chumbo Original',  hex: '#2A2A30', accent: '#A855F7', metalness: 0.78, roughness: 0.24, clearcoat: 0.85, price: 4500 },
  { id: 'graphite', name: 'Titânio Aço Acetinado',  hex: '#52525B', accent: '#A855F7', metalness: 0.88, roughness: 0.2,  clearcoat: 0.95, price: 5400 },
  { id: 'silver',   name: 'Prata Oficial Furius',   hex: '#CCCCCC', accent: '#7C3AED', metalness: 0.92, roughness: 0.14, clearcoat: 1.0,  price: 5900 },
  { id: 'arctic',   name: 'Branco Puro Oficial',    hex: '#F4F4F6', accent: '#4A0C6B', metalness: 0.22, roughness: 0.14, clearcoat: 1.0,  price: 3500 },
];

export const MOTOR_OPTIONS = [
  {
    id: 'none',
    name: 'Apenas Casco (Pré-Rigging Mercury)',
    shortName: 'Sem Motor',
    hp: '0 HP',
    hpNumeric: 0,
    cylinders: 'Pré-Rigging',
    weight: '0 kg',
    price: 0,
    scale: 0,
    accentHex: '#52525B',
    desc: 'Casco completo com bacia, chicote e direção prontos para receber seu motor.',
  },
  {
    id: 'm115',
    name: 'Mercury Pro XS 115 HP Command Thrust',
    shortName: 'Mercury 115 Pro XS',
    hp: '115 HP',
    hpNumeric: 115,
    cylinders: '2.1L 4 Cilindros',
    weight: '165 kg',
    price: 74000,
    scale: 0.88,
    accentHex: '#8B5CF6',
    desc: 'Arrancada imediata, baixo peso na popa e eficiência ideal para o Falcus Z-570.',
  },
  {
    id: 'm200',
    name: 'Mercury V6 200 HP Pro XS 3.4L',
    shortName: 'Mercury V6 200 Pro XS',
    hp: '200 HP',
    hpNumeric: 200,
    cylinders: '3.4L V6 24V',
    weight: '215 kg',
    price: 128000,
    scale: 1.0,
    accentHex: '#8B5CF6',
    desc: 'Torque brutal em média rotação, conjunto oficial consagrado na Makinus 630 e Brabus 600.',
  },
  {
    id: 'm300',
    name: 'Mercury V8 300 HP Racing 4.6L AMS',
    shortName: 'Mercury V8 300R',
    hp: '300 HP',
    hpNumeric: 300,
    cylinders: '4.6L V8 Racing',
    weight: '239 kg',
    price: 189000,
    scale: 1.12,
    accentHex: '#8B5CF6',
    desc: 'Capô esculpido V8 aspirado com aletas laterais, Jack Plate e rabeta Sport Master.',
  },
  {
    id: 'm400',
    name: 'Mercury Racing V10 400R 5.7L',
    shortName: 'Mercury V10 400R',
    hp: '400 HP',
    hpNumeric: 400,
    cylinders: '5.7L V10 Racing',
    weight: '315 kg',
    price: 264000,
    scale: 1.22,
    accentHex: '#FFFFFF',
    desc: 'Propulsão extrema V10 com hélice Revolution-X de 4 pás em inox e controle DTS.',
  },
];

// ============================================================================
// SISTEMA AVANÇADO DE PISOS NÁUTICOS EM EVA 8MM CNC (SUPERFÍCIES vs ENVELOPADO 90°)
// ============================================================================

export const EVA_INSTALL_MODES = [
  {
    id: 'none',
    name: 'Sem Piso EVA (Alumínio Original)',
    shortName: 'S/ Piso EVA',
    badge: 'SÉRIE',
    desc: 'Convés e cockpit em chapa naval 5052-H34 com acabamento antiderrapante original.',
  },
  {
    id: 'surfaces',
    name: 'Por Superfícies (Proa, Cockpit, Popa ou Ambos)',
    shortName: 'Superfícies CNC',
    badge: 'MODULAR',
    desc: 'Aplicação nas plataformas horizontais e tampas recortadas em CNC — escolha 1, 2 ou todas as áreas.',
  },
  {
    id: 'wrapped',
    name: 'Envelopado Total 90° (Todo o Interior + Paredes + Corrimões)',
    shortName: 'Envelopado 90° Completo',
    badge: 'PREMIUM 90°',
    desc: 'EVA em todo o barco: pisos, tampas, paredes internas, anteparas, junções contínuas de 90° parede-piso e corrimões/bordas.',
    fixedPrice: 14800,
  },
];

export const EVA_SURFACE_ZONES = [
  {
    id: 'bow',
    name: 'Proa',
    fullLabel: 'Plataforma & Tampas de Proa',
    desc: 'Paiol de âncora, caixas de varas, tampa central, bandeja de pedal e bordas frontais.',
    price: 3400,
  },
  {
    id: 'cockpit',
    name: 'Cockpit',
    fullLabel: 'Piso Central & Posto de Comando',
    desc: 'Assoalho central rebaixado, apoios de pés sob os consoles e degrau de acesso.',
    price: 2900,
  },
  {
    id: 'stern',
    name: 'Popa',
    fullLabel: 'Plataforma de Popa & Viveiros',
    desc: 'Tampas duplas do viveiro aerado, tampa do porão técnico e passadiços traseiros.',
    price: 3100,
  },
];

export const EVA_COLOR_COMBOS = [
  {
    id: 'ocre-preto',
    name: 'Ocre Teca c/ Preto',
    tag: 'CLÁSSICO TEAK',
    baseHex: '#C6843E',
    lineHex: '#0D0D10',
  },
  {
    id: 'preto-azul',
    name: 'Preto Carbono c/ Azul Royal',
    tag: 'BASS RACING',
    baseHex: '#15161C',
    lineHex: '#0088FF',
  },
  {
    id: 'preto-violeta',
    name: 'Preto Obsidiana c/ Violeta Furius',
    tag: 'OFICIAL FURIUS',
    baseHex: '#13111B',
    lineHex: '#9333EA',
  },
  {
    id: 'cinza-preto',
    name: 'Cinza Titânio c/ Preto',
    tag: 'TÉRMICO PRO',
    baseHex: '#7B808C',
    lineHex: '#0E0E12',
  },
  {
    id: 'caramelo-branco',
    name: 'Terracota Imperial c/ Branco',
    tag: 'LUXO IATE',
    baseHex: '#A45A32',
    lineHex: '#F4F4F8',
  },
  {
    id: 'areia-cafe',
    name: 'Areia Desert c/ Café Expresso',
    tag: 'RIO ARAGUAIA',
    baseHex: '#CCB08A',
    lineHex: '#382012',
  },
  {
    id: 'preto-prata',
    name: 'Preto Fosco c/ Prata Gelo',
    tag: 'STEALTH',
    baseHex: '#141418',
    lineHex: '#D4D4DC',
  },
  {
    id: 'chumbo-laranja',
    name: 'Chumbo Tático c/ Laranja Racing',
    tag: 'TORNEIO PRO',
    baseHex: '#2C2E36',
    lineHex: '#FF6B00',
  },
  {
    id: 'marinho-branco',
    name: 'Azul Oceânico c/ Branco Puro',
    tag: 'OFFSHORE',
    baseHex: '#143361',
    lineHex: '#F5F7FA',
  },
  {
    id: 'oliva-preto',
    name: 'Verde Oliva Militar c/ Preto',
    tag: 'EXPEDIÇÃO',
    baseHex: '#4B5939',
    lineHex: '#0D0E0B',
  },
];

export const EVA_LINE_PATTERNS = [
  {
    id: 'planks',
    name: 'Tábuas Clássicas Teak',
    shortName: 'Tábuas Teak',
    desc: 'Frisos longitudinais contínuos com moldura chanfrada perimetral dupla.',
  },
  {
    id: 'chevron',
    name: 'Espinha de Peixe (Chevron 45°)',
    shortName: 'Espinha Chevron',
    desc: 'Linhas anguladas em V convergindo no eixo central da embarcação.',
  },
  {
    id: 'diamond',
    name: 'Diamante Escamado Grip',
    shortName: 'Diamante Pro',
    desc: 'Malha cruzada em losangos de máxima tração para pesca esportiva em pé.',
  },
  {
    id: 'hex',
    name: 'Colmeia Hexagonal CNC',
    shortName: 'Hexagonal CNC',
    desc: 'Geometria aeroespacial em favos fresados com drenagem multidirecional.',
  },
  {
    id: 'blocks',
    name: 'Painéis Modulares Furius',
    shortName: 'Painéis Furius',
    desc: 'Quadros técnicos escalonados com linhas duplas e trilhos laterais.',
  },
];

export const DEFAULT_EVA_CONFIG = {
  mode: 'wrapped', // 'none' | 'surfaces' | 'wrapped'
  zones: ['bow', 'cockpit', 'stern'],
  colorId: 'ocre-preto',
  patternId: 'planks',
  customBaseHex: null,
  customLineHex: null,
};

export function calcEvaPrice(evaConfig) {
  if (!evaConfig || evaConfig.mode === 'none') return 0;
  if (evaConfig.mode === 'wrapped') return 14800;

  const active = EVA_SURFACE_ZONES.filter((z) => evaConfig.zones?.includes(z.id));
  if (active.length === 0) return 0;
  if (active.length === 3) return 8900; // Combo completo das 3 superfícies
  const raw = active.reduce((sum, z) => sum + z.price, 0);
  return active.length === 2 ? raw - 300 : raw;
}

export function describeEvaConfig(evaConfig) {
  if (!evaConfig || evaConfig.mode === 'none') return null;
  const combo =
    EVA_COLOR_COMBOS.find((c) => c.id === evaConfig.colorId) || EVA_COLOR_COMBOS[0];
  const pat =
    EVA_LINE_PATTERNS.find((p) => p.id === evaConfig.patternId) || EVA_LINE_PATTERNS[0];
  const colorLabel =
    evaConfig.customBaseHex && evaConfig.customLineHex
      ? `Bicolor Personalizado (${evaConfig.customBaseHex.toUpperCase()} c/ ${evaConfig.customLineHex.toUpperCase()})`
      : combo.name;

  if (evaConfig.mode === 'wrapped') {
    return `EVA Envelopado 90° Completo (Piso + Paredes + Corrimões) • ${colorLabel} • ${pat.shortName}`;
  }

  const activeNames = EVA_SURFACE_ZONES.filter((z) => evaConfig.zones?.includes(z.id)).map(
    (z) => z.name
  );
  if (activeNames.length === 0) return null;
  const zoneText =
    activeNames.length === 3 ? 'Todas as Superfícies' : activeNames.join(' + ');
  return `EVA Superfícies (${zoneText}) • ${colorLabel} • ${pat.shortName}`;
}

export const ACCESSORIES = [
  {
    id: 'sonar',
    name: 'Glass Cockpit Duplo GPS/Sonar 12" Touch',
    tag: 'ELETRÔNICA',
    desc: 'Telas gêmeas de alta definição no console + transdutor SideScan UHD.',
    price: 16500,
  },
  {
    id: 'trolling',
    name: 'Motor Elétrico de Proa GPS + Pedal Embutido',
    tag: 'PESCA PRO',
    desc: 'Travamento via satélite Spot-Lock com pedal alojado na bandeja embutida da proa.',
    price: 19800,
  },
  {
    id: 'led',
    name: 'Pack Iluminação Subaquática Violet-Glow IP68',
    tag: 'ESTÉTICA 3D',
    desc: 'Barras de LED subaquáticas violeta/branco na popa + luzes nos paióis.',
    price: 4600,
  },
  {
    id: 'audio',
    name: 'Sistema de Som Marinizado 800W DSP',
    tag: 'ÁUDIO',
    desc: '4 alto-falantes coaxiais embutidos nas laterais + subwoofer selado e amplificador.',
    price: 7200,
  },
  {
    id: 'cover',
    name: 'Capa Rodoviária Ripstop Impermeável Sob Medida',
    tag: 'PROTEÇÃO',
    desc: 'Tecido náutico respirável UV50+ com cintas catraca para viagem em rodovia.',
    price: 3800,
  },
  {
    id: 'trailer',
    name: 'Carreta Rodoviária Furius Tandem Sport Edition',
    tag: 'FURIUS CUSTOM',
    desc: 'Chassi em A rebaixado em V, eixo duplo com freio a disco e pinças violeta, rodas esportivas 6 raios diamantadas, estepe lateral, torre de proa com escada/guincho e degraus em EVA CNC.',
    price: 24000,
  },
];

export const HOTSPOTS_3D = [
  {
    id: 'bow',
    code: '01',
    title: 'Proa, Bandeja de Pedal & Motor GPS',
    detail: 'Plataforma elevada com bandeja rebaixada para o pedal do motor elétrico, paiol de âncora e cunhos em inox.',
    pos: [0, 0.40, 2.05],
    cameraPreset: 'bow',
  },
  {
    id: 'deck',
    code: '02',
    title: 'Tampas Vedadas & Furos dos Bancos 3/4"',
    detail: '07 tampas individuais chanfradas em CAD Forma com fechos slam-latch em inox e bases usinadas de 6 parafusos com furo central 3/4" para bancos de pesca.',
    pos: [0, 0.36, 1.02],
    cameraPreset: 'deck',
  },
  {
    id: 'cockpit',
    code: '03',
    title: 'Cockpit & Bancos Concha Vazados',
    detail: 'Consoles aerodinâmicos, volante inox de 3 raios, comando lateral DTS e poltronas concha com recortes passantes esportivos.',
    pos: [0.45, 0.62, -0.35],
    cameraPreset: 'cockpit',
  },
  {
    id: 'motor',
    code: '04',
    title: 'Mercury V8/V10 Forma 3D + Sport Master',
    detail: 'Jack Plate billet vazado, pistões de trim hidráulico, capô com aletas de admissão, rabeta torpedo com captação baixa e hélice 4 pás em inox.',
    pos: [0, 0.62, -3.05],
    cameraPreset: 'motor',
  },
];

export const STORY_CHAPTERS = [
  {
    index: '01 / MODELAGEM CAD FORMA B-REP',
    watermark: 'FORMA 3D',
    title: 'PRECISÃO DE TAMPAS E CONVÉS.',
    subtitle: 'Geometria sólida estanque projetada com Forma 3D (paióis, dobradiças e bases 3/4").',
    description:
      'Cada embarcação da linha Furius — Falcus Z-570, Brabus 600, Makinus 630, V8 Apex e GT-R 750 — conta com tampas individuais vedadas, puxadores embutidos em inox e bases usinadas para bancos giratórios.',
    metric: '07 PAIÓIS + VIVEIRO DUPLO AERADO',
    cameraPreset: 'deck',
    envMode: 'ocean',
    throttle: 22,
    openHatches: true,
  },
  {
    index: '02 / RAIO-X DE ENGENHARIA',
    watermark: 'TIG 5052',
    title: 'ESQUELETO NAVAL EM SOLDA TIG.',
    subtitle: 'Alumínio Naval 5052-H34 de 3.5mm a 5.0mm com cavernamento longitudinal.',
    description:
      'A visão Raio-X revela a estrutura construída em Goiânia: longarinas contínuas intertravadas, cavernas escalonadas sob o V do casco e tanque central em alumínio com quebra-ondas.',
    metric: 'ZERO REBITES • 100% TIG ESTRUTURAL',
    cameraPreset: 'xray',
    envMode: 'xray',
    throttle: 15,
    openHatches: false,
  },
  {
    index: '03 / COMANDO & BANCOS VAZADOS',
    watermark: 'COCKPIT',
    title: 'ERGONOMIA DE COCKPIT DE CAÇA.',
    subtitle: 'Poltronas concha com furos passantes esportivos, volante inox 3 raios e comando DTS.',
    description:
      'Bancos anatômicos de competição esculpidos em 3D com aberturas de ventilação e cintos, somados às bases rápidas 3/4" nas plataformas de proa e popa para transição imediata para a pesca.',
    metric: 'BANCOS CONCHA + BASES INOX 3/4"',
    cameraPreset: 'cockpit',
    envMode: 'ocean',
    throttle: 48,
    openHatches: false,
  },
  {
    index: '04 / PARCERIA MERCURY RACING',
    watermark: '88 KNOTS',
    title: 'DETALHAMENTO MECÂNICO EXTREMO.',
    subtitle: 'Capô aletado V8/V10, Jack Plate billet, pistões de trim, torpedo Sport Master e hélice 4 pás.',
    description:
      'Modelagem refinada do conjunto de propulsão: mangueira corrugada de rigging, alívios duplos de escape, placa anticavitação, tomadas de água no nariz do torpedo e hélice inox girando em tempo real.',
    metric: 'ATÉ 400 HP • HÉLICE 4 PÁS INOX',
    cameraPreset: 'motor',
    envMode: 'ocean',
    throttle: 95,
    openHatches: false,
  },
];

export const SHIPPING_REGIONS = [
  { id: 'factory', name: 'Retirada Técnica na Fábrica Furius — Av. Perimetral Norte, 6410 (Goiânia - GO)', price: 0, days: 'Agendado' },
  { id: 'co',      name: 'Frete Segurado — Goiás, Centro-Oeste & Tocantins (Rota Araguaia)',              price: 3900, days: '3 a 6 dias' },
  { id: 'se-s',    name: 'Frete Segurado — Sudeste & Sul (Carreta Prancha Dedicada)',                     price: 5400, days: '5 a 8 dias' },
  { id: 'ne-n',    name: 'Frete Segurado — Nordeste & Norte (Transporte Especial)',                       price: 8200, days: '8 a 14 dias' },
];

export const formatBRL = (val) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);
