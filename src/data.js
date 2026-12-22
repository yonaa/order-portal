// Kalandra orders demo data library. Fictional company, people and customers; deterministic so every load matches.
const TODAY = new Date(2026, 11, 22); // Tue 22 Dec 2026
const NOW_MIN = 10 * 60 + 30; // demo clock 10:30 WIB, order cut-off is 15:00 the working day before delivery
const CUTOFF = 15 * 60;
const CO = { name: 'PT Kalandra Pangan Distribusi', short: 'Kalandra', npwp: '0912.3456.7801.2000', addr: 'Jl. Pangeran Antasari 88, Cilandak, Jakarta Selatan 12430', bank: 'BCA 527 019 8834 · PT Kalandra Pangan Distribusi', phone: '021 7590 2288' };
const HOLIDAYS = { '2026-12-24': 'Christmas Eve (collective leave)', '2026-12-25': 'Christmas Day', '2026-12-31': "New Year's Eve (collective leave)", '2027-01-01': "New Year's Day" };
const MIN_ORDER = 1500000;

let _s = 20261222; const rnd = () => ((_s = (_s * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)];
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pdd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const hm = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

const WH = { CKR: 'Cikarang', SBY: 'Surabaya' };
const CATS = [['cof', 'Coffee & tea'], ['dai', 'Dairy & alternatives'], ['syr', 'Syrups & sauces'], ['dry', 'Dry goods & bakery'], ['pak', 'Packaging'], ['kit', 'Kitchen equipment'], ['cln', 'Cleaning & hygiene']];
const TIERS = { std: { n: 'Standard', d: 0 }, silver: { n: 'Silver', d: .03 }, gold: { n: 'Gold', d: .06 }, key: { n: 'Key account', d: .06 } };
const TERMS = { COD: { n: 'COD', days: 0, x: 'Pay the driver on delivery' }, PRE: { n: 'Prepaid', days: 0, x: 'Transfer before we pack' }, N14: { n: 'NET 14', days: 14, x: 'Invoice due 14 days after delivery' }, N30: { n: 'NET 30', days: 30, x: 'Invoice due 30 days after delivery' } };
// route: delivery weekdays (1 = Mon), shipping warehouse
const ROUTES = [
  { id: 'JKS', n: 'Jakarta Selatan', days: [1, 4], wh: 'CKR' }, { id: 'JKP', n: 'Jakarta Pusat & Utara', days: [2, 5], wh: 'CKR' },
  { id: 'JKB', n: 'Jakarta Barat & Tangerang', days: [3, 5], wh: 'CKR' }, { id: 'BKS', n: 'Bekasi & Cikarang', days: [2, 4], wh: 'CKR' },
  { id: 'BDG', n: 'Bandung', days: [3], wh: 'CKR' }, { id: 'SBY', n: 'Surabaya', days: [1, 3, 5], wh: 'SBY' }, { id: 'BAL', n: 'Bali', days: [2], wh: 'SBY' },
];
const STAFF = [
  { id: 's1', name: 'Irwan Maulana', role: 'Head of Sales, HoReCa', c: '#a2670b' },
  { id: 's2', name: 'Hendra Saputra', role: 'Key Account Executive', c: '#0c5eb0' },
  { id: 's3', name: 'Melati Kusuma', role: 'Sales Executive, Jakarta', c: '#2b7b77' },
  { id: 's4', name: 'Gede Wirawan', role: 'Sales Executive, East Java & Bali', c: '#4d4cb3' },
  { id: 'a1', name: 'Putri Handayani', role: 'Order Admin', c: '#8441a5' },
  { id: 'w1', name: 'Fajar Nugroho', role: 'Warehouse Manager, Cikarang', c: '#238632' },
  { id: 'w2', name: 'Budi Santoso', role: 'Logistics Manager, Surabaya', c: '#616163' },
  { id: 'f1', name: 'Sekar Ayuningtyas', role: 'Finance Controller', c: '#964abc' },
  { id: 'f2', name: 'Lestari Wulandari', role: 'AR Officer', c: '#aa322b' },
];
const ME = 'a1', FIN = 'f1';
const DRIVERS = [
  { n: 'Joko Pranoto', plate: 'B 9142 KCX', wh: 'CKR' }, { n: 'Slamet Hidayat', plate: 'B 9387 KCX', wh: 'CKR' }, { n: 'Rizky Ramadhan', plate: 'B 9561 PKL', wh: 'CKR' },
  { n: 'Wayan Sudarma', plate: 'L 9023 UZ', wh: 'SBY' }, { n: 'Agus Setiawan', plate: 'L 9187 UZ', wh: 'SBY' },
];
const ETAS = ['08:00–10:00', '10:00–12:00', '13:00–15:00', '15:00–17:00'];

// suppliers = active vendors in the Kalandra vendor portal
const SUP = ['PT Kopi Gunung Halimun', 'CV Teh Puncak Wangi', 'CV Susu Lembang Segar', 'PT Sirup Rasa Nusantara', 'PT Cokelat Jawa Raya', 'PT Tepung Prima Abadi', 'PT Kemasan Hijau Lestari', 'CV Gelas Plastik Sentosa', 'CV Dapur Baja Teknik', 'PT Mesin Kopi Andalan', 'PT Bersih Cemerlang Mandiri'];
// code, name, cat, unit, pack, base price per unit (excl. PPN), stock Cikarang, stock Surabaya, MOQ, supplier
const PRODUCTS = [
  ['C01', 'Espresso blend Halimun', 'cof', 'kg', '1 kg', 285000, 420, 160, 2, 0], ['C02', 'Gayo arabica single origin', 'cof', 'kg', '1 kg', 345000, 85, 40, 2, 0],
  ['C03', 'Lampung robusta house blend', 'cof', 'kg', '1 kg', 165000, 600, 300, 5, 0], ['C04', 'Decaf espresso blend', 'cof', 'pack', '500 g', 198000, 14, 6, 2, 0],
  ['C05', 'Cold brew concentrate', 'cof', 'carton', '6 × 1 L', 390000, 60, 20, 1, 0], ['C06', 'Jasmine tea leaves', 'cof', 'kg', '1 kg', 120000, 150, 80, 1, 1],
  ['C07', 'Earl grey tea bags', 'cof', 'pack', '100 pcs', 95000, 210, 90, 2, 1], ['C08', 'Ceremonial matcha powder', 'cof', 'pack', '500 g', 410000, 0, 12, 1, 1],
  ['D01', 'Fresh milk full cream', 'dai', 'carton', '12 × 1 L', 252000, 900, 300, 2, 2], ['D02', 'Barista milk', 'dai', 'carton', '12 × 1 L', 276000, 640, 220, 2, 2],
  ['D03', 'Oat milk barista edition', 'dai', 'carton', '12 × 1 L', 468000, 30, 10, 1, 2], ['D04', 'Whipping cream', 'dai', 'carton', '12 × 1 L', 780000, 120, 40, 1, 2],
  ['D05', 'Sweetened condensed milk', 'dai', 'carton', '48 × 370 g', 612000, 95, 60, 1, 2], ['D06', 'Almond milk', 'dai', 'carton', '12 × 1 L', 552000, 0, 0, 1, 2],
  ['D07', 'Unsalted butter', 'dai', 'carton', '10 × 1 kg', 1150000, 48, 20, 1, 2],
  ['S01', 'Vanilla syrup', 'syr', 'bottle', '750 ml', 89000, 380, 150, 6, 3], ['S02', 'Caramel syrup', 'syr', 'bottle', '750 ml', 89000, 340, 140, 6, 3],
  ['S03', 'Hazelnut syrup', 'syr', 'bottle', '750 ml', 92000, 24, 30, 6, 3], ['S04', 'Palm sugar syrup', 'syr', 'bottle', '1 L', 68000, 500, 260, 6, 3],
  ['S05', 'Chocolate sauce', 'syr', 'bottle', '2 kg', 215000, 110, 45, 2, 4], ['S06', 'Salted caramel sauce', 'syr', 'bottle', '2 kg', 198000, 70, 30, 2, 3],
  ['B01', 'Bread flour, high protein', 'dry', 'sack', '25 kg', 365000, 220, 140, 2, 5], ['B02', 'Cake flour', 'dry', 'sack', '25 kg', 340000, 160, 90, 2, 5],
  ['B03', 'Caster sugar', 'dry', 'sack', '25 kg', 415000, 180, 100, 1, 5], ['B04', 'Brown sugar sachets', 'dry', 'carton', '1000 × 8 g', 210000, 260, 120, 1, 5],
  ['B05', 'Cocoa powder', 'dry', 'kg', '1 kg', 155000, 140, 60, 2, 4], ['B06', 'Dark couverture 55%', 'dry', 'pack', '5 kg', 985000, 38, 14, 1, 4],
  ['B07', 'Frozen croissant dough', 'dry', 'carton', '60 pcs', 690000, 8, 25, 1, 5],
  ['P01', 'Double-wall paper cup 8 oz', 'pak', 'carton', '500 pcs', 640000, 300, 120, 1, 6], ['P02', 'Double-wall paper cup 12 oz', 'pak', 'carton', '500 pcs', 720000, 280, 110, 1, 6],
  ['P03', 'PET cup 16 oz', 'pak', 'carton', '1000 pcs', 610000, 190, 90, 1, 7], ['P04', 'Dome lid 16 oz', 'pak', 'carton', '1000 pcs', 380000, 200, 90, 1, 7],
  ['P05', 'Paper straw 6 mm', 'pak', 'carton', '5000 pcs', 425000, 75, 40, 1, 6], ['P06', 'Kraft takeaway bag', 'pak', 'carton', '500 pcs', 395000, 130, 60, 1, 6],
  ['P07', 'Cup carrier, 2 cups', 'pak', 'carton', '300 pcs', 330000, 18, 25, 1, 6],
  ['K01', 'Milk pitcher 600 ml', 'kit', 'pcs', '1 pcs', 165000, 60, 25, 2, 8], ['K02', 'Espresso tamper 58 mm', 'kit', 'pcs', '1 pcs', 245000, 34, 12, 1, 9],
  ['K03', 'Grinder burr set 64 mm', 'kit', 'pcs', '1 pcs', 1850000, 4, 2, 1, 9], ['K04', 'Digital scale 0.1 g', 'kit', 'pcs', '1 pcs', 385000, 45, 20, 1, 8],
  ['K05', 'Stainless gastronorm pan 1/1', 'kit', 'pcs', '1 pcs', 310000, 70, 30, 2, 8],
  ['L01', 'Espresso machine cleaning tablets', 'cln', 'pack', '100 pcs', 235000, 120, 50, 1, 10], ['L02', 'Food-safe sanitiser', 'cln', 'carton', '4 × 5 L', 420000, 90, 40, 1, 10],
  ['L03', 'Dishwashing liquid', 'cln', 'carton', '4 × 5 L', 260000, 150, 70, 1, 10], ['L04', 'Grinder cleaning pellets', 'cln', 'pack', '430 g', 189000, 40, 15, 1, 10],
].map(([c, n, cat, unit, pack, price, ckr, sby, moq, s]) => ({ id: c, sku: 'KAL-' + c, n, cat, unit, pack, price, stock: { CKR: ckr, SBY: sby }, moq, sup: SUP[s], lo: cat === 'kit' ? 8 : 20 }));

// name, type, tier, terms, credit limit (Rp jt, 0 = set from exposure), route, rep, outlets, PIC [name, role, phone], domain, PO required
const C0 = [
  ['Senandika Coffee', 'Café chain', 'silver', 'N14', 0, 'JKS', 's3', [['Senandika Kemang', 'Jl. Kemang Raya 41, Mampang Prapatan, Jakarta Selatan'], ['Senandika Senopati', 'Jl. Senopati 72, Kebayoran Baru, Jakarta Selatan'], ['Senandika Cipete', 'Jl. Cipete Raya 9, Cilandak, Jakarta Selatan']], ['Laras Pramesti', 'Purchasing lead', '0812 1188 4410'], 'senandika.contoh.id', 0],
  ['Hotel Sagara Menteng', 'Hotel', 'gold', 'N30', 0, 'JKP', 's2', [['Main kitchen', 'Jl. Teuku Umar 18, Menteng, Jakarta Pusat'], ['Sagara Lobby Lounge', 'Jl. Teuku Umar 18, Menteng, Jakarta Pusat']], ['Bonifasius Tarigan', 'F&B manager', '0811 9020 7731'], 'hotelsagara.contoh.id', 1],
  ['Dapur Tiga Saudara', 'Restaurant group', 'std', 'N14', 40, 'JKB', 's3', [['Tiga Saudara Puri', 'Jl. Puri Indah Raya Blok U1, Kembangan, Jakarta Barat'], ['Tiga Saudara Gading Serpong', 'Jl. Boulevard Gading Serpong M5, Tangerang']], ['Yohana Sitompul', 'Owner', '0813 1452 9087'], 'tigasaudara.contoh.id', 0],
  ['Kedai Lereng', 'Café', 'std', 'COD', 0, 'BKS', 's3', [['Kedai Lereng Jababeka', 'Ruko Jababeka Blok C12, Cikarang Utara, Bekasi']], ['Dimas Ardiansyah', 'Owner', '0813 9921 4470'], 'kedailereng.contoh.id', 0],
  ['Arunika Resort Nusa Dua', 'Resort', 'key', 'N30', 250, 'BAL', 's4', [['Main kitchen', 'Kawasan Pariwisata Nusa Dua Lot N4, Badung, Bali'], ['Arunika Beach Club', 'Kawasan Pariwisata Nusa Dua Lot N4, Badung, Bali'], ['Arunika Pastry Kitchen', 'Kawasan Pariwisata Nusa Dua Lot N4, Badung, Bali']], ['Komang Ayu Lestari', 'Purchasing manager', '0812 3871 2205'], 'arunikaresort.contoh.id', 1],
  ['Roti Embun Bakery', 'Bakery', 'std', 'PRE', 0, 'SBY', 's4', [['Roti Embun Darmo', 'Jl. Raya Darmo 115, Tegalsari, Surabaya']], ['Fenny Gunawan', 'Owner', '0812 3301 6618'], 'rotiembun.contoh.id', 0],
  ['Warung Kopi Pojok Tebet', 'Café', 'std', 'N14', 25, 'JKS', 's3', [['Pojok Tebet', 'Jl. Tebet Raya 58, Tebet, Jakarta Selatan']], ['Rendy Saputro', 'Owner', '0812 8890 1123'], 'kopipojok.contoh.id', 0],
  ['Langit Senja Rooftop', 'Restaurant', 'silver', 'N30', 80, 'JKS', 's2', [['Langit Senja SCBD', 'Jl. Jend. Sudirman Kav. 52, Senayan, Jakarta Selatan']], ['Michelle Hartanto', 'Restaurant manager', '0811 1702 4456'], 'langitsenja.contoh.id', 0],
  ['Hotel Palma Kuningan', 'Hotel', 'gold', 'N30', 120, 'JKS', 's2', [['Main kitchen', 'Jl. H.R. Rasuna Said Kav. 10, Kuningan, Jakarta Selatan']], ['Antonius Wibowo', 'Executive chef', '0812 9011 3340'], 'hotelpalma.contoh.id', 1],
  ['Bakmi Raos Group', 'Restaurant group', 'silver', 'N14', 60, 'JKP', 's3', [['Bakmi Raos Kelapa Gading', 'Jl. Boulevard Raya QA2, Kelapa Gading, Jakarta Utara'], ['Bakmi Raos Sabang', 'Jl. H. Agus Salim 31, Menteng, Jakarta Pusat']], ['Sinta Halim', 'Operations manager', '0813 1020 5561'], 'bakmiraos.contoh.id', 0],
  ['Kopi Tepi Kali', 'Café', 'std', 'COD', 0, 'JKB', 's3', [['Tepi Kali Kebon Jeruk', 'Jl. Panjang 21, Kebon Jeruk, Jakarta Barat']], ['Bagas Pratama', 'Owner', '0857 1123 8890'], 'tepikali.contoh.id', 0],
  ['Dua Bunga Patisserie', 'Bakery', 'silver', 'PRE', 0, 'JKP', 's3', [['Dua Bunga Cikini', 'Jl. Cikini Raya 44, Menteng, Jakarta Pusat']], ['Clarissa Gunadi', 'Owner', '0812 1900 7781'], 'duabunga.contoh.id', 0],
  ['Gelato Rimba', 'Café', 'std', 'N14', 20, 'BKS', 's3', [['Gelato Rimba Summarecon', 'Jl. Bulevar Ahmad Yani, Summarecon Bekasi']], ['Nadine Kusnadi', 'Owner', '0813 8800 2214'], 'gelatorimba.contoh.id', 0],
  ['Hotel Cendana Surabaya', 'Hotel', 'gold', 'N30', 140, 'SBY', 's4', [['Main kitchen', 'Jl. Embong Malang 21, Genteng, Surabaya']], ['Hadi Prasetya', 'Purchasing manager', '0811 3320 4499'], 'hotelcendana.contoh.id', 1],
  ['Kopi Darmo Lima', 'Café', 'std', 'N14', 25, 'SBY', 's4', [['Darmo Lima', 'Jl. Darmo Permai III 5, Dukuh Pakis, Surabaya']], ['Yudi Kristanto', 'Owner', '0812 3155 0912'], 'darmolima.contoh.id', 0],
  ['Warung Mak Ijah Catering', 'Catering', 'std', 'COD', 0, 'BKS', 's3', [['Dapur Tambun', 'Jl. Sultan Hasanudin 88, Tambun Selatan, Bekasi']], ['Ijah Rohimah', 'Owner', '0858 1200 3345'], 'makijah.contoh.id', 0],
  ['Teras Bandung Coffee', 'Café', 'silver', 'N14', 35, 'BDG', 's3', [['Teras Dago', 'Jl. Ir. H. Juanda 120, Coblong, Bandung'], ['Teras Braga', 'Jl. Braga 61, Sumur Bandung, Bandung']], ['Rizal Firmansyah', 'Head barista', '0812 2045 6670'], 'terasbandung.contoh.id', 0],
  ['Villa Kirana Ubud', 'Resort', 'gold', 'N30', 110, 'BAL', 's4', [['Main kitchen', 'Jl. Raya Sanggingan, Ubud, Gianyar, Bali']], ['Ni Luh Sekarini', 'F&B manager', '0813 3710 2288'], 'villakirana.contoh.id', 1],
  ['Sate Nusantara Group', 'Restaurant group', 'silver', 'N30', 90, 'JKB', 's2', [['Sate Nusantara Puri', 'Jl. Puri Kencana Blok K7, Kembangan, Jakarta Barat'], ['Sate Nusantara BSD', 'Jl. Pahlawan Seribu, BSD City, Tangerang Selatan']], ['Hendri Lubis', 'Purchasing', '0812 1007 6655'], 'satenusantara.contoh.id', 0],
  ['Kafe Buku Ruang Baca', 'Café', 'std', 'N14', 15, 'JKP', 's3', [['Ruang Baca Salemba', 'Jl. Salemba Raya 28, Senen, Jakarta Pusat']], ['Aditya Nugraha', 'Owner', '0856 9120 4471'], 'ruangbaca.contoh.id', 0],
  ['Hotel Tirta Bandung', 'Hotel', 'silver', 'N30', 100, 'BDG', 's2', [['Main kitchen', 'Jl. Asia Afrika 102, Sumur Bandung, Bandung']], ['Wulan Permatasari', 'Executive chef', '0811 2208 9031'], 'hoteltirta.contoh.id', 1],
  ['Dapur Arek Surabaya', 'Restaurant', 'std', 'N14', 30, 'SBY', 's4', [['Dapur Arek Manyar', 'Jl. Manyar Kertoarjo 47, Mulyorejo, Surabaya']], ['Eko Prasetyo', 'Owner', '0812 3088 7710'], 'dapurarek.contoh.id', 0],
  ['Seduh Pagi Coffee', 'Café chain', 'silver', 'N14', 30, 'JKS', 's3', [['Seduh Pagi Fatmawati', 'Jl. RS Fatmawati 30, Cilandak, Jakarta Selatan'], ['Seduh Pagi Bintaro', 'Jl. Bintaro Utama 3A, Tangerang Selatan']], ['Gita Maharani', 'Operations lead', '0813 1888 2390'], 'seduhpagi.contoh.id', 0],
  ['Grand Laguna Convention Hotel', 'Hotel', 'key', 'N30', 300, 'BKS', 's2', [['Banquet kitchen', 'Jl. Jababeka Raya Kav. 1, Cikarang Utara, Bekasi'], ['Laguna Café', 'Jl. Jababeka Raya Kav. 1, Cikarang Utara, Bekasi']], ['Robert Simatupang', 'Purchasing manager', '0811 8100 2201'], 'grandlaguna.contoh.id', 1],
  ['Pantai Kuta Bistro', 'Restaurant', 'std', 'N14', 30, 'BAL', 's4', [['Kuta Beachfront', 'Jl. Pantai Kuta 12, Kuta, Badung, Bali']], ['Putu Arya Wiguna', 'Owner', '0813 3802 6644'], 'kutabistro.contoh.id', 0],
];
const CONTRACT = { c5: { C01: 255000, D02: 252000, P02: 655000, S01: 79000, D04: 715000 }, c24: { D01: 229000, B01: 330000, P01: 585000, C03: 149000 } };
const CUSTOMERS = C0.map(([name, type, tier, terms, lim, route, rep, outlets, pic, dom, poReq], i) => ({
  id: 'c' + (i + 1), code: 'CUS-' + String(1001 + i * 7), name, type, tier, terms, limit: lim * 1e6, route, rep, poReq: !!poReq,
  outlets: outlets.map(([n, a]) => ({ n, a })), pic: [{ n: pic[0], role: pic[1], phone: pic[2], email: `${pic[0].split(' ')[0].toLowerCase()}@${dom}` }, { n: 'Accounts payable', role: 'Finance', phone: '021 ' + (5000000 + i * 31337).toString().slice(0, 7), email: `ap@${dom}` }],
  npwp: `0${(71 + i) % 99}.${String(100 + i * 37).slice(-3)}.${String(400 + i * 53).slice(-3)}.${i % 9}-0${String(10 + i).slice(-2)}.000`, since: 2019 + (i % 7), contract: CONTRACT['c' + (i + 1)] || {},
}));

const P = id => PRODUCTS.find(p => p.id === id);
const priceFor = (p, c) => c?.contract?.[p.id] ?? Math.round(p.price * (1 - TIERS[c?.tier || 'std'].d) / 100) * 100;
// Prices exclude PPN. DPP other value = 11/12 of the price after discount, PPN = 12% of DPP; each step rounded to the nearest rupiah.
const calc = (lines, qf = l => l.q) => { let gross = 0, net = 0; lines.forEach(l => { const q = qf(l) || 0; gross += q * l.list; net += q * l.pr; }); const dpp = Math.round(net * 11 / 12), ppn = Math.round(dpp * 12 / 100); return { gross, disc: gross - net, net, dpp, ppn, total: net + ppn }; };
const mkLine = (c, pid, q) => { const p = P(pid); return { p: pid, q, list: p.price, pr: priceFor(p, c), res: 0, dl: null }; };
const routeOf = c => ROUTES.find(r => r.id === c.route);
const nextRouteDay = (c, from) => { for (let k = 1; k < 20; k++) { const d = addD(from, k), w = d.getDay(); if (w && w < 6 && !HOLIDAYS[iso(d)] && routeOf(c).days.includes(w)) return iso(d); } return iso(addD(from, 1)); };

/* ---------- orders, invoices, returns ---------- */
const ORDERS = [], INVOICES = [], RETURNS = [];
const CATFOR = { 'Café': ['cof', 'dai', 'syr', 'pak', 'pak', 'cln'], 'Café chain': ['cof', 'dai', 'syr', 'pak', 'cln', 'kit'], Hotel: ['cof', 'dai', 'dry', 'syr', 'cln', 'kit'], Resort: ['cof', 'dai', 'dry', 'syr', 'cln'], Restaurant: ['dai', 'dry', 'syr', 'cln', 'pak'], 'Restaurant group': ['dai', 'dry', 'syr', 'cln', 'pak'], Bakery: ['dry', 'dai', 'pak', 'cof'], Catering: ['dry', 'dai', 'pak', 'cln'] };
const randLines = c => {
  const n = 2 + Math.floor(rnd() * 4), big = ['Hotel', 'Resort', 'Restaurant group'].includes(c.type) ? 2 : 1, used = new Set(), out = [];
  for (let i = 0; i < n * 3 && out.length < n; i++) { const cat = pick(CATFOR[c.type]), ps = PRODUCTS.filter(p => p.cat === cat && !used.has(p.id) && p.id !== 'D06' && p.id !== 'C08' && p.id !== 'K03'), p = ps.length && pick(ps); if (!p) continue; used.add(p.id); out.push(mkLine(c, p.id, p.moq * (1 + Math.floor(rnd() * 3)) * big)); }
  return out;
};
const FLOW = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];
const C = id => CUSTOMERS.find(c => c.id === id);
// spec: cust, ago, st, lines [[pid, q]], extras
const SPECS = [
  // hand-made scenarios
  { c: 'c3', ago: 52, st: 'delivered', unpaid: 1 }, { c: 'c3', ago: 0, st: 'placed', tm: 541, hold: 'overdue', by: 'portal', l: [['D01', 6], ['B01', 4], ['S04', 12]] },
  { c: 'c19', ago: 100, st: 'delivered', unpaid: 1 }, { c: 'c20', ago: 140, st: 'delivered', unpaid: 1 }, { c: 'c7', ago: 28, st: 'delivered', unpaid: 1 }, { c: 'c9', ago: 45, st: 'delivered', unpaid: 1 },
  { c: 'c4', ago: 30, st: 'completed' }, { c: 'c4', ago: 14, st: 'completed' }, { c: 'c4', ago: 1, st: 'shipped', tm: 642, by: 'portal', date: 0, l: [['C03', 10], ['D01', 4], ['S02', 6], ['P03', 2]], ship: { drv: 'Joko Pranoto', plate: 'B 9142 KCX', eta: '13:00–15:00', tm: 520 } },
  { c: 'c6', ago: 20, st: 'completed' }, { c: 'c6', ago: 1, st: 'confirmed', tm: 820, by: 'portal', l: [['B01', 6], ['B02', 4], ['D07', 2], ['B06', 1]] },
  { c: 'c12', ago: 1, st: 'confirmed', tm: 700, by: 'portal', proof: 1, l: [['B02', 4], ['D04', 3], ['B05', 4], ['P06', 2]] },
  { c: 'c1', ago: 33, st: 'completed' }, { c: 'c1', ago: 19, st: 'completed' }, { c: 'c1', ago: 10, st: 'delivered', l: [['C01', 12], ['D02', 10], ['S01', 12], ['S02', 6], ['P02', 2]] },
  { c: 'c1', ago: 6, st: 'partial', by: 'portal', l: [['C01', 10], ['D02', 8], ['D03', 4], ['S01', 6], ['P01', 2]], short: { D03: 2, D02: 1 } },
  { c: 'c1', ago: 1, st: 'placed', tm: 960, by: 'portal', l: [['D03', 6], ['C01', 6], ['L01', 1]] },
  { c: 'c2', ago: 26, st: 'delivered', l: [['D04', 12], ['D07', 8], ['B01', 10], ['C02', 10]] }, { c: 'c2', ago: 15, st: 'delivered', l: [['D01', 40], ['D04', 10], ['B06', 6], ['B03', 6]] },
  { c: 'c2', ago: 5, st: 'delivered', l: [['D07', 10], ['D04', 12], ['B01', 8], ['C01', 10]] }, { c: 'c2', ago: 2, st: 'confirmed', l: [['D03', 20], ['D01', 20], ['C01', 6]] },
  { c: 'c5', ago: 40, st: 'completed' }, { c: 'c5', ago: 21, st: 'completed' }, { c: 'c5', ago: 8, st: 'delivered' }, { c: 'c5', ago: 2, st: 'packed', date: 0, l: [['C01', 20], ['D02', 30], ['P02', 6], ['S01', 24], ['D04', 6]] },
  { c: 'c5', ago: 0, st: 'placed', tm: 515, by: 's4', l: [['D03', 16], ['D02', 20], ['B06', 4], ['S03', 12]] },
  { c: 'c10', ago: 6, st: 'confirmed', date: -4, l: [['D01', 12], ['B01', 6], ['S05', 4]] },
  { c: 'c8', ago: 7, st: 'delivered', ret: 1, l: [['D04', 6], ['C02', 6], ['S06', 4], ['P05', 1]] },
  { c: 'c13', ago: 0, st: 'placed', tm: 575, by: 'portal', hold: 'limit', l: [['D04', 14], ['D05', 8], ['S03', 12], ['P03', 6]] },
  { c: 'c23', ago: 0, st: 'placed', tm: 600, by: 'portal', l: [['C08', 2], ['D03', 8], ['C01', 8], ['P02', 2]] },
  { c: 'c16', ago: 0, st: 'placed', tm: 480, by: 's3', l: [['B01', 4], ['D01', 6], ['P06', 3], ['L03', 2]] },
  { c: 'c22', ago: 0, st: 'placed', tm: 615, by: 'portal', l: [['D01', 8], ['S04', 12], ['B04', 2]] },
  { c: 'c24', ago: 1, st: 'packed', date: 0, l: [['D01', 40], ['B01', 12], ['P01', 10], ['C03', 20]] },
  { c: 'c15', ago: 20, st: 'returned' }, { c: 'c11', ago: 9, st: 'cancelled', why: 'Customer request' }, { c: 'c21', ago: 0, st: 'draft', tm: 590, by: 's2', l: [['D04', 6], ['B01', 4]] },
  { c: 'c14', ago: 3, st: 'shipped', date: -1, ship: { drv: 'Wayan Sudarma', plate: 'L 9023 UZ', eta: '10:00–12:00', tm: 450 } },
];
// fill to ~60 with everyday history
for (let k = 0; k < 26; k++) {
  const c = CUSTOMERS[6 + Math.floor(rnd() * 19)], ago = 3 + Math.floor(rnd() * 58), r = rnd();
  SPECS.push({ c: c.id, ago, st: ago > 9 ? (r < .07 ? 'cancelled' : 'completed') : r < .5 ? 'delivered' : 'completed', why: 'Duplicate order' });
}
SPECS.sort((a, b) => b.ago - a.ago || (a.tm || 0) - (b.tm || 0));
let invN = 0;
SPECS.forEach((s, i) => {
  const c = C(s.c), created = addD(TODAY, -s.ago), ct = iso(created), r = routeOf(c), by = s.by || (rnd() < .5 ? 'portal' : c.rep);
  const lines = s.l ? s.l.map(([p, q]) => mkLine(c, p, q)) : randLines(c);
  const date = s.date != null ? iso(addD(TODAY, s.date)) : s.st === 'placed' || s.st === 'draft' ? nextRouteDay(c, addD(TODAY, 1)) : nextRouteDay(c, created);
  const tm = s.tm || 420 + Math.floor(rnd() * 480), mm = String(created.getMonth() + 1).padStart(2, '0');
  const o = { id: 'o' + (i + 1), no: `ORD-${String(created.getFullYear()).slice(2)}${mm}-${String(101 + i * 3).padStart(4, '0')}`, cust: c.id, outlet: Math.floor(rnd() * c.outlets.length), created: ct, tm: hm(tm), by, wh: r.wh, date, st: s.st, lines, notes: '',
    po: c.poReq || rnd() < .55 ? `PO/${c.name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase()}/${String(created.getFullYear()).slice(2)}${mm}/${String(100 + Math.floor(rnd() * 800))}` : '',
    hold: null, pay: {}, ship: null, pod: null, inv: null, cancel: null, log: [] };
  const pic = c.pic[0].n, L = (t, mins, who, a, x) => o.log.push({ t, tm: hm(mins), who, a, x: x || '' });
  L(ct, tm, by === 'portal' ? pic : by, s.st === 'draft' ? 'Draft saved' : 'Order placed', by === 'portal' ? 'Customer portal' : 'Entered by sales');
  if (s.hold) { o.hold = { why: s.hold, ok: null }; L(ct, tm, 'System', s.hold === 'limit' ? 'Credit hold: over credit limit' : 'Credit hold: overdue invoice'); }
  const stI = s.st === 'completed' || s.st === 'returned' || s.st === 'partial' ? 4 : FLOW.indexOf(s.st);
  const cd = s.ago > 2 && iso(addD(created, 1)) < date ? iso(addD(created, 1)) : ct;
  if (stI >= 1) { lines.forEach(l => l.res = l.q); L(cd, cd === ct ? Math.min(tm + 20 + Math.floor(rnd() * 50), 1010) : 480 + Math.floor(rnd() * 120), ME, 'Confirmed, stock reserved', WH[o.wh]); }
  if (c.terms === 'PRE' && stI >= 1 && (stI >= 2 || s.proof)) { o.pay = { proof: { name: `transfer_${o.no}.jpg`, t: stI >= 2 ? cd : iso(TODAY), tm: '09:12' } }; L(o.pay.proof.t, stI >= 2 ? Math.min(tm + 10, 1015) : 552, pic, 'Transfer proof uploaded'); if (stI >= 2) { o.pay.ok = { who: 'f2', t: cd }; L(cd, Math.min(tm + 40, 1020), 'f2', 'Payment verified against bank mutation'); } }
  const pk = iso(addD(pdd(date), -1)) < cd ? cd : iso(addD(pdd(date), -1));
  if (stI >= 2) L(pk, pk === ct ? Math.max(900, tm + 90) : 900, o.wh === 'CKR' ? 'w1' : 'w2', 'Picked and packed');
  const dv = DRIVERS.filter(d => d.wh === o.wh), dr = s.ship ? s.ship : { ...pick(dv), eta: pick(ETAS), tm: 400 + Math.floor(rnd() * 60) };
  if (stI >= 3) { o.ship = { drv: dr.drv || dr.n, plate: dr.plate, eta: dr.eta, t: date, tm: hm(dr.tm) }; L(date, dr.tm, o.wh === 'CKR' ? 'w1' : 'w2', 'Shipped', `${o.ship.drv} · ${o.ship.plate}`); }
  if (stI >= 4) {
    lines.forEach(l => l.dl = l.q - (s.short?.[l.p] || 0));
    o.pod = { by: pic, t: date, tm: hm(dr.tm + 180), photo: `POD_${o.no}.jpg` }; L(date, dr.tm + 180, o.ship.drv, s.st === 'partial' ? 'Partially delivered' : 'Delivered', pic);
    if (c.terms === 'COD') { o.pay = { cod: 1, ok: { who: o.ship.drv, t: date } }; L(date, dr.tm + 181, o.ship.drv, 'COD payment collected'); }
    if (s.st !== 'partial') {
      const inv = { id: 'i' + (++invN), no: '', order: o.id, cust: c.id, date, due: iso(addD(pdd(date), TERMS[c.terms].days)), amt: calc(lines, l => l.dl).total, cn: 0, paid: null, fp: '' };
      let paidD = TERMS[c.terms].days ? addD(pdd(inv.due), -Math.floor(rnd() * 5)) : pdd(date);
      if (iso(paidD) >= iso(TODAY)) paidD = addD(TODAY, -1); if (iso(paidD) < date) paidD = pdd(date);
      if (!s.unpaid && (s.st !== 'delivered' || c.terms === 'COD' || c.terms === 'PRE')) { inv.paid = { t: iso(paidD), ref: `TRF ${c.code} ${o.no.slice(-4)}`, who: 'f2' }; }
      INVOICES.push(inv); o.inv = inv.id; L(date, 1020, 'f2', 'Invoice issued');
      if (inv.paid) { o.st = s.st === 'returned' ? 'returned' : 'completed'; if (TERMS[c.terms].days) L(inv.paid.t, 600, 'f2', 'Payment received'); } else o.st = 'delivered';
    }
  }
  if (s.st === 'cancelled') { o.st = 'cancelled'; o.cancel = { why: s.why || 'Customer request', who: c.rep, t: cd }; L(cd, 640, c.rep, 'Cancelled', s.why); }
  if (s.st === 'returned') { const l = o.lines[0], rq = l.dl; RETURNS.push({ id: 'r1', order: o.id, lines: [{ p: l.p, q: rq }], why: 'Damaged in delivery', note: 'Cartons crushed, seal broken.', st: 'approved', t: iso(addD(pdd(date), 1)), ok: { who: FIN, t: iso(addD(pdd(date), 2)) }, cn: calc([{ ...l, q: rq }]).total }); L(iso(addD(pdd(date), 2)), 640, FIN, 'Return approved, credit note issued'); }
  if (s.ret) RETURNS.push({ id: 'r2', order: o.id, lines: [{ p: o.lines[0].p, q: 2 }], why: 'Damaged in delivery', note: 'Two cartons arrived dented and leaking.', st: 'requested', t: iso(addD(TODAY, -1)), photo: 'damaged_cartons.jpg' });
  if (s.unpaid && o.inv) INVOICES.find(x => x.id === o.inv).paid = null, o.st = 'delivered';
  o.log.sort((a, b) => (a.t + a.tm).localeCompare(b.t + b.tm));
  ORDERS.push(o);
});
// invoice numbers + tax invoice serials in date order
[...INVOICES].sort((a, b) => a.date.localeCompare(b.date)).forEach((v, k) => { v.no = `INV-${v.date.slice(2, 4)}${v.date.slice(5, 7)}-${String(301 + k * 2).padStart(4, '0')}`; v.fp = '04002' + v.date.slice(2, 4) + '00' + String(118340 + k * 17).padStart(8, '0'); });
RETURNS.forEach(r => { if (r.st === 'approved') { const v = INVOICES.find(x => x.order === r.order); if (v) v.cn = r.cn; } });
const OPEN_ST = ['placed', 'confirmed', 'paid', 'packed', 'shipped', 'partial', 'delivered'];
const invDue = v => v.paid ? 0 : v.amt - v.cn;
const ordVal = o => calc(o.lines, l => l.dl ?? l.q - (l.cut || 0)).total;
// credit exposure = unpaid invoices + open orders not yet invoiced
const expo = (cid, os, vs) => vs.filter(v => v.cust === cid).reduce((a, v) => a + invDue(v), 0) + os.filter(o => o.cust === cid && OPEN_ST.includes(o.st) && !o.inv).reduce((a, o) => a + ordVal(o), 0);
C('c1').limit = Math.ceil((expo('c1', ORDERS, INVOICES) + 60e6) / 5e6) * 5e6;
C('c2').limit = Math.ceil((expo('c2', ORDERS, INVOICES) + 9e6) / 5e6) * 5e6;
