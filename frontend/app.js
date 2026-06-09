const STORAGE_KEY = 'pd_sentra_atap_catalog_v1';
const SETTINGS_KEY = 'pd_sentra_atap_settings_v1';
const ADMIN_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'SentraAtap2026';

const defaultProducts = [
  {id:cryptoId(), brand:'Kanmuri', name:'Genteng Keramik Full Flat', category:'Genteng Keramik', color:'Natural Red / Brown', price:'Hubungi Admin', size:'± 31 x 32 cm', coverage:'± 14 pcs/m²', tilesPerM2:'14', active:true, image:'https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=900&q=80', description:'Genteng keramik premium dengan tampilan rapi, kuat, dan cocok untuk hunian modern maupun klasik.'},
  {id:cryptoId(), brand:'M-Class', name:'Genteng Beton Flat Modern', category:'Genteng Beton', color:'Charcoal / Grey / Brown', price:'Hubungi Admin', size:'± 33 x 42 cm', coverage:'± 10 pcs/m²', tilesPerM2:'10', active:true, image:'https://images.unsplash.com/photo-1622495893726-f1478dcebc03?auto=format&fit=crop&w=900&q=80', description:'Genteng beton dengan desain flat minimalis, cocok untuk rumah modern dan proyek renovasi.'},
  {id:cryptoId(), brand:'Sakura Roof', name:'Genteng Metal Pasir', category:'Genteng Metal', color:'Merah / Hitam / Coklat', price:'Hubungi Admin', size:'Lembar', coverage:'Sesuai tipe', tilesPerM2:'', active:true, image:'https://images.unsplash.com/photo-1584738766473-61c083514bf4?auto=format&fit=crop&w=900&q=80', description:'Genteng metal ringan dengan lapisan pasir, praktis untuk pemasangan dan cocok untuk berbagai kebutuhan bangunan.'},
  {id:cryptoId(), brand:'Jatiwangi', name:'Genteng Tanah Liat Press', category:'Genteng Tanah Liat', color:'Natural Terracotta', price:'Hubungi Admin', size:'Variatif', coverage:'± 20 pcs/m²', tilesPerM2:'20', active:true, image:'https://images.unsplash.com/photo-1597244211915-6ef5f0f7e461?auto=format&fit=crop&w=900&q=80', description:'Genteng tanah liat klasik dengan karakter natural, ekonomis, dan banyak digunakan untuk rumah tinggal.'},
  {id:cryptoId(), brand:'Aksesoris Atap', name:'Nok Atas / Nok Samping', category:'Aksesoris Atap', color:'Menyesuaikan genteng', price:'Hubungi Admin', size:'Sesuai tipe', coverage:'Sesuai kebutuhan', tilesPerM2:'', active:true, image:'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80', description:'Aksesoris pendukung pemasangan genteng agar hasil atap lebih rapi dan kuat.'}
];

const defaultSettings = {
  storeName:'PD Sentra Atap',
  whatsapp:'6281234567890',
  contactHeadline:'Datang ke toko atau konsultasi lewat WhatsApp.',
  address:'Alamat toko dapat diatur dari halaman admin.',
  mapEmbed:'https://www.google.com/maps?q=Jakarta%20Indonesia&output=embed'
};

function cryptoId(){ return 'id_' + Math.random().toString(36).slice(2) + Date.now().toString(36); }
function getProducts(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw){ localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProducts)); return defaultProducts; }
  try { return JSON.parse(raw); } catch { return defaultProducts; }
}
function saveProducts(products){ localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); }
function getSettings(){
  const raw = localStorage.getItem(SETTINGS_KEY);
  if(!raw){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings)); return defaultSettings; }
  try { return {...defaultSettings, ...JSON.parse(raw)}; } catch { return defaultSettings; }
}
function saveSettings(settings){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
function waLink(message='Halo PD Sentra Atap, saya mau konsultasi genteng.'){
  const settings = getSettings();
  const clean = String(settings.whatsapp || '').replace(/[^0-9]/g,'');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
function formatWhatsappDisplay(raw){
  const clean = String(raw || '').replace(/[^0-9]/g,'');
  if(!clean) return 'Nomor WhatsApp dapat diatur dari admin.';
  if(clean.startsWith('62')) return '+' + clean.replace(/(62)(\d{3})(\d{4})(\d+)/, '$1 $2-$3-$4');
  if(clean.startsWith('0')) return clean.replace(/(0\d{3})(\d{4})(\d+)/, '$1-$2-$3');
  return clean;
}
function mapSearchLink(settings){
  const query = settings.address && !settings.address.includes('diatur dari admin')
    ? settings.address
    : settings.storeName || 'PD Sentra Atap';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function isGoogleMapsEmbedUrl(url){
  return /^https:\/\/www\.google\.com\/maps\/embed/i.test(String(url || '').trim());
}
function getMapOpenLink(settings){
  const raw = String(settings.mapEmbed || '').trim();
  if(raw && !isGoogleMapsEmbedUrl(raw)) return raw;
  return mapSearchLink(settings);
}

function getMapIframeUrl(settings){
  const raw = String(settings.mapEmbed || '').trim();

  // Kalau admin isi Google Maps embed URL asli, pakai langsung.
  if(isGoogleMapsEmbedUrl(raw)) return raw;

  // Kalau admin isi alamat toko, tampilkan map berdasarkan alamat.
  const address = String(settings.address || '').trim();
  if(address && !address.toLowerCase().includes('diatur dari admin')){
    return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  }

  // Fallback terakhir.
  return `https://www.google.com/maps?q=${encodeURIComponent(settings.storeName || 'PD Sentra Atap')}&output=embed`;
}
function fallbackImage(product){
  return `https://placehold.co/900x650/9d3f25/fff?text=${encodeURIComponent(product.brand + ' ' + product.name)}`;
}
function getTilesPerM2(product){
  const direct = String(product.tilesPerM2 || '').replace(',', '.').trim();
  const directNum = Number(direct);
  if(Number.isFinite(directNum) && directNum > 0) return directNum;
  const match = String(product.coverage || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  const parsed = match ? Number(match[1]) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}
function formatNumber(num){
  return new Intl.NumberFormat('id-ID', {maximumFractionDigits: 2}).format(num);
}

function normalizeText(value){
  return String(value || '').toLowerCase();
}
function productMaterial(product){
  const text = normalizeText(`${product.category} ${product.name} ${product.description}`);
  if(text.includes('beton')) return 'Beton';
  if(text.includes('keramik')) return 'Keramik';
  if(text.includes('tanah liat') || text.includes('jatiwangi')) return 'Tanah Liat';
  if(text.includes('metal')) return 'Metal';
  if(text.includes('aksesoris') || text.includes('nok')) return 'Aksesoris';
  return product.category || 'Lainnya';
}
function productColorFamilies(product){
  const text = normalizeText(product.color);
  const families = [];
  if(text.includes('merah') || text.includes('red') || text.includes('terracotta')) families.push('Merah / Terracotta');
  if(text.includes('hitam') || text.includes('black') || text.includes('charcoal')) families.push('Hitam / Charcoal');
  if(text.includes('abu') || text.includes('grey') || text.includes('gray')) families.push('Abu-abu');
  if(text.includes('coklat') || text.includes('brown')) families.push('Coklat');
  if(text.includes('natural')) families.push('Natural');
  if(!families.length && product.color) families.push(product.color.split('/')[0].trim());
  return families.length ? families : ['Sesuai Tipe'];
}
function productUseCase(product){
  const material = productMaterial(product);
  if(material === 'Beton') return 'Cocok untuk rumah modern, minimalis, renovasi, dan proyek yang membutuhkan tampilan rapi.';
  if(material === 'Keramik') return 'Cocok untuk hunian premium yang mengutamakan finishing mengkilap, presisi, dan daya tahan warna.';
  if(material === 'Tanah Liat') return 'Cocok untuk rumah tropis, bangunan klasik, dan pelanggan yang menyukai tampilan natural.';
  if(material === 'Metal') return 'Cocok untuk renovasi cepat, struktur ringan, dan area yang membutuhkan pemasangan praktis.';
  if(material === 'Aksesoris') return 'Digunakan untuk melengkapi pemasangan atap seperti nok, pinggir, sambungan, dan finishing.';
  return 'Cocok dipilih setelah menyesuaikan model atap, luas bangunan, warna, dan kebutuhan proyek.';
}
function productConsultChecklist(product){
  const checklist = ['Stok dan warna tersedia', 'Harga terbaru', 'Estimasi pengiriman'];
  if(getTilesPerM2(product)) checklist.unshift('Total kebutuhan genteng');
  checklist.push('Kebutuhan nok dan aksesoris');
  return checklist;
}
function productWhatsappMessage(product){
  const perM2 = getTilesPerM2(product);
  return [
    'Halo PD Sentra Atap, saya mau konsultasi produk genteng.',
    '',
    `Produk: ${product.brand || '-'} - ${product.name || '-'}`,
    `Kategori: ${product.category || '-'}`,
    `Material: ${productMaterial(product)}`,
    `Warna: ${product.color || '-'}`,
    `Ukuran: ${product.size || '-'}`,
    `Kebutuhan per m²: ${perM2 ? formatNumber(perM2) + ' pcs/m²' : (product.coverage || 'Perlu konsultasi')}`,
    '',
    'Mohon info stok, harga terbaru, rekomendasi aksesoris/nok, dan estimasi pengiriman.'
  ].join('\n');
}
function optionList(values){
  return [...new Set(values.filter(Boolean))].sort();
}

function initPublic(){
  const productGrid = document.getElementById('productGrid');
  if(!productGrid) return;
  const searchInput = document.getElementById('searchInput');
  const brandFilter = document.getElementById('brandFilter');
  const categoryFilter = document.getElementById('categoryFilter');
  const materialFilter = document.getElementById('materialFilter');
  const colorFilter = document.getElementById('colorFilter');
  const calcDataFilter = document.getElementById('calcDataFilter');
  const modal = document.getElementById('productModal');
  const modalContent = document.getElementById('modalContent');
  const calcProduct = document.getElementById('calcProduct');
  const calcArea = document.getElementById('calcArea');
  const calcWaste = document.getElementById('calcWaste');
  const calcButton = document.getElementById('calcButton');
  const calcResult = document.getElementById('calcResult');
  const calcWhatsapp = document.getElementById('calcWhatsapp');
  const settings = getSettings();
  document.title = `${settings.storeName} - Katalog Genteng Profesional`;
  document.querySelectorAll('.brand-mark strong').forEach(el => el.textContent = settings.storeName);
  const contactMessage = 'Halo PD Sentra Atap, saya mau konsultasi genteng. Mohon info stok, harga, dan estimasi kebutuhan.';
  const contactHref = waLink(contactMessage);
  setHref('navWhatsapp', contactHref);
  setHref('heroWhatsapp', contactHref);
  setHref('contactWhatsapp', contactHref);
  setHref('floatingWhatsapp', contactHref);
  const mapOpenLink = getMapOpenLink(settings);
  setHref('contactMapLink', mapOpenLink);
  setHref('mapFallbackLink', mapOpenLink);
  text('contactTitle', settings.contactHeadline || 'Hubungi PD Sentra Atap untuk konsultasi genteng dan kebutuhan atap Anda.');
  text('contactAddress', settings.address);
  text('contactAddressDetail', settings.address);
  text('contactWaText', formatWhatsappDisplay(settings.whatsapp));

  const mapFrame = document.getElementById('mapFrame');
  const mapFallbackCard = document.getElementById('mapFallbackCard');

  if(mapFrame){
    mapFrame.src = getMapIframeUrl(settings);
    mapFrame.hidden = false;
  }
  if(mapFallbackCard){
    mapFallbackCard.hidden = true;
  }
  const products = getProducts();
  const activeProducts = products.filter(p => p.active !== false);
  const brands = [...new Set(activeProducts.map(p => p.brand).filter(Boolean))].sort();
  const categories = [...new Set(activeProducts.map(p => p.category).filter(Boolean))].sort();
  const materials = optionList(activeProducts.map(productMaterial));
  const colors = optionList(activeProducts.flatMap(productColorFamilies));
  text('statBrands', brands.length); text('statProducts', activeProducts.length);
  brandFilter.innerHTML = '<option value="all">Semua Merk</option>' + brands.map(b => `<option>${escapeHtml(b)}</option>`).join('');
  categoryFilter.innerHTML = '<option value="all">Semua Kategori</option>' + categories.map(c => `<option>${escapeHtml(c)}</option>`).join('');
  if(materialFilter) materialFilter.innerHTML = '<option value="all">Semua Material</option>' + materials.map(m => `<option>${escapeHtml(m)}</option>`).join('');
  if(colorFilter) colorFilter.innerHTML = '<option value="all">Semua Warna</option>' + colors.map(c => `<option>${escapeHtml(c)}</option>`).join('');
  const brandStrip = document.getElementById('brandStrip');
  brandStrip.innerHTML = brands.map(b => {
    const count = activeProducts.filter(p => p.brand === b).length;
    return `<button class="brand-chip" data-brand="${escapeAttr(b)}"><strong>${escapeHtml(b)}</strong><span>${count} jenis produk</span></button>`;
  }).join('');
  brandStrip.querySelectorAll('[data-brand]').forEach(btn => btn.addEventListener('click', () => { brandFilter.value = btn.dataset.brand; renderProducts(); document.getElementById('catalog').scrollIntoView({behavior:'smooth'}); }));

  initCalculator();

  function initCalculator(){
    const calcProductEl = document.getElementById('calcProduct');
    const calcResultEl = document.getElementById('calcResult');
    const calcButtonEl = document.getElementById('calcButton');
    const calcWhatsappEl = document.getElementById('calcWhatsapp');

    if(!calcProductEl || !calcResultEl) return;

    const mainTabButtons = Array.from(document.querySelectorAll('[data-main-calc-tab]'));
    const basicPanel = document.getElementById('calcBasicPanel');
    const advancedPanel = document.getElementById('calcAdvancedPanel');

    const basicArea = document.getElementById('calcBasicArea');
    const basicWaste = document.getElementById('calcBasicWaste');

    const advMethodButtons = Array.from(document.querySelectorAll('[data-adv-calc-method]'));
    const advAreaPanel = document.getElementById('calcAdvAreaPanel');
    const advDimensionPanel = document.getElementById('calcAdvDimensionPanel');
    const advArea = document.getElementById('calcAdvArea');
    const advLength = document.getElementById('calcAdvLength');
    const advWidth = document.getElementById('calcAdvWidth');
    const advRoofModel = document.getElementById('calcAdvRoofModel');
    const advSlopeFactor = document.getElementById('calcAdvSlopeFactor');
    const advWaste = document.getElementById('calcAdvWaste');
    const advRidgeLength = document.getElementById('calcAdvRidgeLength');

    let activeMode = 'basic';
    let activeAdvMethod = 'area';

    const roofModelLabels = {
      pelana: 'Atap Pelana',
      limasan: 'Atap Limasan',
      miring: 'Atap Miring Sederhana',
      custom: 'Custom / Kombinasi'
    };

    const roofModelBaseFactors = {
      pelana: 1.00,
      limasan: 1.08,
      miring: 1.00,
      custom: 1.15
    };

    const calculableProducts = activeProducts.filter(p => getTilesPerM2(p) > 0);

    calcProductEl.innerHTML = calculableProducts.length
      ? calculableProducts.map(p => `<option value="${escapeAttr(p.id)}">${escapeHtml(p.brand)} - ${escapeHtml(p.name)} (${formatNumber(getTilesPerM2(p))} pcs/m²)</option>`).join('')
      : '<option value="">Belum ada produk dengan data pcs/m²</option>';

    function numberValue(el, fallback = 0){
      if(!el) return fallback;
      const value = Number(String(el.value || '').replace(',', '.'));
      return Number.isFinite(value) ? value : fallback;
    }

    function selectedProduct(){
      return calculableProducts.find(p => p.id === calcProductEl.value);
    }

    function setMainMode(mode){
      activeMode = mode;
      mainTabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.mainCalcTab === mode));
      if(basicPanel) basicPanel.hidden = mode !== 'basic';
      if(advancedPanel) advancedPanel.hidden = mode !== 'advanced';
      calculate();
    }

    function setAdvancedMethod(method){
      activeAdvMethod = method;
      advMethodButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.advCalcMethod === method));
      if(advAreaPanel) advAreaPanel.hidden = method !== 'area';
      if(advDimensionPanel) advDimensionPanel.hidden = method !== 'dimension';
      calculate();
    }

    mainTabButtons.forEach(btn => btn.addEventListener('click', () => setMainMode(btn.dataset.mainCalcTab)));
    advMethodButtons.forEach(btn => btn.addEventListener('click', () => setAdvancedMethod(btn.dataset.advCalcMethod)));

    function calculateBasic(product){
      const area = numberValue(basicArea);
      const waste = Math.max(0, numberValue(basicWaste, 0));
      const perM2 = getTilesPerM2(product);

      if(area <= 0){
        return {ok:false, message:'Masukkan luas atap atau luas bangunan lebih dari 0 m².'};
      }

      const baseQty = Math.ceil(area * perM2);
      const totalQty = Math.ceil(area * perM2 * (1 + waste / 100));

      const message = [
        'Halo PD Sentra Atap, saya mau konsultasi kebutuhan genteng.',
        '',
        'Mode hitung: Basic',
        `Produk: ${product.brand} - ${product.name}`,
        `Luas atap/bangunan: ${formatNumber(area)} m²`,
        `Kebutuhan: ${formatNumber(perM2)} pcs/m²`,
        `Estimasi genteng utama: ${formatNumber(baseQty)} pcs`,
        `Cadangan waste: ${formatNumber(waste)}%`,
        `Total estimasi: ${formatNumber(totalQty)} pcs`,
        '',
        'Mohon info stok, harga terbaru, rekomendasi aksesoris/nok, dan estimasi pengiriman.'
      ].join('\n');

      return {
        ok:true,
        html: `
          <div><small>Mode</small><strong>Basic</strong></div>
          <div><small>Luas</small><strong>${formatNumber(area)} m²</strong></div>
          <div><small>Kebutuhan / m²</small><strong>${formatNumber(perM2)} pcs/m²</strong></div>
          <div><small>Genteng Utama</small><strong>${formatNumber(baseQty)} pcs</strong></div>
          <div><small>Total + Waste ${formatNumber(waste)}%</small><strong>${formatNumber(totalQty)} pcs</strong></div>
          <div><small>Langkah Lanjut</small><strong>Konsultasi stok & harga</strong></div>
        `,
        message
      };
    }

    function estimateAdvancedArea(){
      const roofModel = advRoofModel ? advRoofModel.value : 'pelana';
      const slope = numberValue(advSlopeFactor, 1.10);
      const baseFactor = roofModelBaseFactors[roofModel] || 1;

      if(activeAdvMethod === 'dimension'){
        const length = numberValue(advLength);
        const width = numberValue(advWidth);

        if(length <= 0 || width <= 0){
          return {ok:false, message:'Masukkan panjang dan lebar bangunan lebih dari 0 meter.'};
        }

        const footprint = length * width;
        const effective = footprint * baseFactor * slope;

        return {
          ok:true,
          source:'dimension',
          length,
          width,
          footprint,
          effective,
          roofModel,
          slope
        };
      }

      const directArea = numberValue(advArea);
      if(directArea <= 0){
        return {ok:false, message:'Masukkan luas atap efektif lebih dari 0 m².'};
      }

      return {
        ok:true,
        source:'area',
        length:0,
        width:0,
        footprint:directArea,
        effective:directArea,
        roofModel,
        slope
      };
    }

    function estimateRidge(areaInfo){
      const manual = numberValue(advRidgeLength, 0);
      if(manual > 0) return manual;

      if(areaInfo.source === 'dimension' && areaInfo.length > 0 && areaInfo.width > 0){
        const longer = Math.max(areaInfo.length, areaInfo.width);
        const shorter = Math.min(areaInfo.length, areaInfo.width);

        if(areaInfo.roofModel === 'pelana') return Math.round(longer * 10) / 10;
        if(areaInfo.roofModel === 'limasan') return Math.round((longer + shorter) * 1.2 * 10) / 10;
        if(areaInfo.roofModel === 'miring') return Math.round(longer * 0.5 * 10) / 10;

        return Math.round(longer * 1.5 * 10) / 10;
      }

      return Math.round(Math.sqrt(areaInfo.effective) * 1.2 * 10) / 10;
    }

    function calculateAdvanced(product){
      const areaInfo = estimateAdvancedArea();
      if(!areaInfo.ok) return areaInfo;

      const waste = Math.max(0, numberValue(advWaste, 0));
      const perM2 = getTilesPerM2(product);
      const roofLabel = roofModelLabels[areaInfo.roofModel] || 'Model Atap';
      const baseQty = Math.ceil(areaInfo.effective * perM2);
      const totalQty = Math.ceil(areaInfo.effective * perM2 * (1 + waste / 100));
      const ridgeLength = estimateRidge(areaInfo);

      const dimensionLine = areaInfo.source === 'dimension'
        ? `Ukuran bangunan: ${formatNumber(areaInfo.length)} m x ${formatNumber(areaInfo.width)} m. Luas dasar: ${formatNumber(areaInfo.footprint)} m².`
        : `Luas atap efektif diinput langsung: ${formatNumber(areaInfo.effective)} m².`;

      const message = [
        'Halo PD Sentra Atap, saya mau konsultasi kebutuhan genteng.',
        '',
        'Mode hitung: Advanced',
        `Produk: ${product.brand} - ${product.name}`,
        `Model atap: ${roofLabel}`,
        dimensionLine,
        `Faktor kemiringan: ${formatNumber(areaInfo.slope)}x`,
        `Luas atap efektif estimasi: ${formatNumber(areaInfo.effective)} m²`,
        `Kebutuhan: ${formatNumber(perM2)} pcs/m²`,
        `Estimasi genteng utama: ${formatNumber(baseQty)} pcs`,
        `Cadangan waste: ${formatNumber(waste)}%`,
        `Total estimasi genteng: ${formatNumber(totalQty)} pcs`,
        `Estimasi panjang nok/aksesoris awal: ${formatNumber(ridgeLength)} meter`,
        '',
        'Mohon dicek stok, harga, kebutuhan nok/jurai/aksesoris, dan estimasi pengiriman.'
      ].join('\n');

      return {
        ok:true,
        html: `
          <div><small>Mode</small><strong>Advanced</strong></div>
          <div><small>Luas Efektif</small><strong>${formatNumber(areaInfo.effective)} m²</strong></div>
          <div><small>Model Atap</small><strong>${escapeHtml(roofLabel)}</strong></div>
          <div><small>Genteng Utama</small><strong>${formatNumber(baseQty)} pcs</strong></div>
          <div><small>Total + Waste ${formatNumber(waste)}%</small><strong>${formatNumber(totalQty)} pcs</strong></div>
          <div><small>Estimasi Nok</small><strong>${formatNumber(ridgeLength)} m</strong></div>
        `,
        message
      };
    }

    function calculate(){
      const product = selectedProduct();

      if(!product){
        calcResultEl.innerHTML = '<span>Belum ada produk yang memiliki angka kebutuhan genteng per m². Isi dulu data kalkulator dari menu admin.</span>';
        if(calcWhatsappEl) calcWhatsappEl.href = waLink('Halo PD Sentra Atap, saya mau konsultasi hitung kebutuhan genteng.');
        return;
      }

      const result = activeMode === 'advanced'
        ? calculateAdvanced(product)
        : calculateBasic(product);

      if(!result.ok){
        calcResultEl.innerHTML = `<span>${escapeHtml(result.message || 'Data belum lengkap.')}</span>`;
        return;
      }

      calcResultEl.innerHTML = result.html;
      if(calcWhatsappEl) calcWhatsappEl.href = waLink(result.message);
    }

    [
      calcProductEl,
      basicArea,
      basicWaste,
      advArea,
      advLength,
      advWidth,
      advRoofModel,
      advSlopeFactor,
      advWaste,
      advRidgeLength
    ].forEach(el => {
      if(!el) return;
      el.addEventListener('input', calculate);
      el.addEventListener('change', calculate);
    });

    if(calcButtonEl) calcButtonEl.addEventListener('click', calculate);

    setAdvancedMethod('area');
    setMainMode('basic');
    calculate();
  }

  function renderProducts(){
    const q = (searchInput.value || '').toLowerCase();
    const brand = brandFilter.value;
    const cat = categoryFilter.value;
    const material = materialFilter ? materialFilter.value : 'all';
    const color = colorFilter ? colorFilter.value : 'all';
    const calcStatus = calcDataFilter ? calcDataFilter.value : 'all';

    const filtered = activeProducts.filter(p => {
      const hay = `${p.brand} ${p.name} ${p.category} ${p.color} ${p.description} ${productMaterial(p)} ${productUseCase(p)}`.toLowerCase();
      const productColors = productColorFamilies(p);
      const hasCalc = getTilesPerM2(p) > 0;

      return (!q || hay.includes(q))
        && (brand === 'all' || p.brand === brand)
        && (cat === 'all' || p.category === cat)
        && (material === 'all' || productMaterial(p) === material)
        && (color === 'all' || productColors.includes(color))
        && (calcStatus === 'all' || (calcStatus === 'ready' ? hasCalc : !hasCalc));
    });

    productGrid.innerHTML = filtered.length ? filtered.map(productCard).join('') : `<div class="empty-state">Produk tidak ditemukan. Coba ubah filter pencarian atau konsultasi langsung via WhatsApp.</div>`;
    productGrid.querySelectorAll('[data-detail]').forEach(btn => btn.addEventListener('click', () => openDetail(btn.dataset.detail)));
    document.dispatchEvent(new CustomEvent('pd:products-rendered'));
  }
  function openDetail(id){
    const p = activeProducts.find(item => item.id === id); if(!p) return;
    const perM2 = getTilesPerM2(p);
    const checklist = productConsultChecklist(p).map(item => `<li>${escapeHtml(item)}</li>`).join('');
    const colors = productColorFamilies(p).map(c => `<span>${escapeHtml(c)}</span>`).join('');

    modalContent.innerHTML = `<div class="modal-product modal-product-rich">
      <div class="product-img"><img src="${escapeAttr(p.image || fallbackImage(p))}" alt="${escapeAttr(p.name)}" onerror="this.src='${fallbackImage(p)}'"></div>
      <div class="modal-info">
        <div class="product-meta"><span class="pill">${escapeHtml(p.brand)}</span><span class="pill">${escapeHtml(productMaterial(p))}</span><span class="pill">${perM2 ? 'Bisa dihitung' : 'Konsultasi'}</span></div>
        <h2>${escapeHtml(p.name)}</h2>
        <p>${escapeHtml(p.description || 'Detail produk belum diisi.')}</p>

        <div class="rich-highlight">
          <small>Cocok untuk</small>
          <strong>${escapeHtml(productUseCase(p))}</strong>
        </div>

        <div class="modal-specs modal-specs-rich">
          <div><small>Merk</small><strong>${escapeHtml(p.brand || '-')}</strong></div>
          <div><small>Kategori</small><strong>${escapeHtml(p.category || '-')}</strong></div>
          <div><small>Material</small><strong>${escapeHtml(productMaterial(p))}</strong></div>
          <div><small>Warna</small><strong>${escapeHtml(p.color || '-')}</strong></div>
          <div><small>Ukuran</small><strong>${escapeHtml(p.size || '-')}</strong></div>
          <div><small>Kebutuhan</small><strong>${perM2 ? formatNumber(perM2) + ' pcs/m²' : escapeHtml(p.coverage || 'Perlu konsultasi')}</strong></div>
          <div><small>Harga</small><strong>${escapeHtml(p.price || 'Hubungi Admin')}</strong></div>
        </div>

        <div class="color-tags">${colors}</div>

        <div class="consult-box">
          <h3>Yang sebaiknya dikonsultasikan</h3>
          <ul>${checklist}</ul>
        </div>

        <a class="btn btn-primary" href="${waLink(productWhatsappMessage(p))}" target="_blank" rel="noopener">Konsultasi Produk Ini via WhatsApp</a>
      </div>
    </div>`;
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
  }
  document.getElementById('modalClose').addEventListener('click', () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); });
  modal.addEventListener('click', e => { if(e.target === modal) modal.classList.remove('open'); });
  searchInput.addEventListener('input', renderProducts);
  brandFilter.addEventListener('change', renderProducts);
  categoryFilter.addEventListener('change', renderProducts);
  [materialFilter, colorFilter, calcDataFilter].forEach(el => el && el.addEventListener('change', renderProducts));
  renderProducts();
}

function productCard(p){
  const perM2 = getTilesPerM2(p);
  const material = productMaterial(p);
  const colors = productColorFamilies(p).slice(0, 3).map(c => `<span>${escapeHtml(c)}</span>`).join('');
  return `<article class="product-card product-card-rich">
    <div class="product-img">
      <img src="${escapeAttr(p.image || fallbackImage(p))}" alt="${escapeAttr(p.name)}" onerror="this.src='${fallbackImage(p)}'">
      <div class="product-badge">${perM2 ? 'Bisa dihitung' : 'Konsultasi'}</div>
    </div>
    <div class="product-body">
      <div class="product-meta"><span class="pill">${escapeHtml(p.brand)}</span><span class="pill">${escapeHtml(material)}</span></div>
      <h3>${escapeHtml(p.name)}</h3>
      <p>${escapeHtml((p.description || productUseCase(p)).slice(0, 145))}${(p.description || '').length > 145 ? '...' : ''}</p>
      <div class="mini-use-case">${escapeHtml(productUseCase(p))}</div>
      <div class="color-tags">${colors}</div>
      <div class="spec-row">
        <div><small>Warna</small><strong>${escapeHtml(p.color || '-')}</strong></div>
        <div><small>Kebutuhan</small><strong>${perM2 ? formatNumber(perM2) + ' pcs/m²' : escapeHtml(p.coverage || 'Sesuai tipe')}</strong></div>
      </div>
      <div class="product-actions product-actions-compare">
        <button class="btn btn-soft" data-detail="${escapeAttr(p.id)}">Detail</button>
        <button class="btn btn-soft compare-card-btn" data-compare="${escapeAttr(p.id)}" type="button">Bandingkan</button>
        <a class="btn btn-primary" href="${waLink(productWhatsappMessage(p))}" target="_blank" rel="noopener">Tanya WA</a>
      </div>
    </div>
  </article>`;
}

function initProductCompare(){
  // Disabled rescue mode: previous compare feature caused heavy browser load.
  return;
}

function exportQuoteLeadsCsv(){
  if(typeof getQuoteLeads !== 'function') return;

  const leads = getQuoteLeads();
  if(!leads.length){
    alert('Belum ada lead untuk diexport.');
    return;
  }

  const headers = [
    'Tanggal',
    'Status',
    'Nama',
    'WhatsApp',
    'Lokasi Proyek',
    'Produk',
    'Luas',
    'Kebutuhan',
    'Target Pembelian',
    'Lampiran',
    'Catatan'
  ];

  const rows = leads.map(lead => [
    lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '',
    lead.status || 'Baru',
    lead.customerName || '',
    lead.customerWhatsapp || '',
    lead.projectLocation || '',
    typeof productLabelById === 'function' ? productLabelById(lead.productId) : '',
    lead.area || '',
    lead.needType || '',
    lead.urgency || '',
    lead.attachmentName || '',
    lead.notes || ''
  ]);

  function csvCell(value){
    const text = String(value ?? '');
    return '"' + text.replace(/"/g, '""') + '"';
  }

  const csv = [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0,10);
  link.href = url;
  link.download = `pd-sentra-atap-leads-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function initQuoteLeadPolishTools(){
  const exportButton = document.getElementById('exportQuoteLeads');
  if(exportButton && !exportButton.dataset.bound){
    exportButton.dataset.bound = 'yes';
    exportButton.addEventListener('click', exportQuoteLeadsCsv);
  }
}

function initAdminDashboardPolish(){
  if(!document.getElementById('admin-overview-polish')) return;

  function setTextSafe(id, value){
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  }

  const products = getProducts();
  const activeProducts = products.filter(p => p.active !== false);
  const leads = typeof getQuoteLeads === 'function' ? getQuoteLeads() : [];
  const newLeads = leads.filter(l => (l.status || 'Baru') === 'Baru');
  const settings = getSettings();

  setTextSafe('dashTotalProducts', products.length);
  setTextSafe('dashActiveProducts', activeProducts.length);
  setTextSafe('dashTotalLeads', leads.length);
  setTextSafe('dashNewLeads', newLeads.length);
  setTextSafe('dashStoreName', settings.storeName || 'PD Sentra Atap');
  setTextSafe('dashWhatsapp', typeof formatWhatsappDisplay === 'function' ? formatWhatsappDisplay(settings.whatsapp) : (settings.whatsapp || '-'));
  setTextSafe('dashAddress', settings.address || '-');

  const latestWrap = document.getElementById('dashLatestLeads');
  if(latestWrap){
    const latest = leads.slice(0, 5);
    if(!latest.length){
      latestWrap.innerHTML = '<p class="empty-admin-state">Belum ada lead penawaran.</p>';
    } else {
      latestWrap.innerHTML = latest.map(lead => {
        const status = lead.status || 'Baru';
        const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
        const product = typeof productLabelById === 'function' ? productLabelById(lead.productId) : '-';
        return `<article>
          <div>
            <strong>${escapeHtml(lead.customerName || '-')}</strong>
            <span>${escapeHtml(created)} · ${escapeHtml(product)}</span>
            <small>${escapeHtml(lead.projectLocation || '-')}</small>
          </div>
          <em>${escapeHtml(status)}</em>
        </article>`;
      }).join('');
    }
  }
}

function initAdminAuth(){
  if(!document.body.classList.contains('admin-body')) return true;

  const loginForm = document.getElementById('adminLoginForm');
  const loginError = document.getElementById('adminLoginError');
  const logoutButton = document.getElementById('adminLogout');

  function showAdmin(){
    document.body.classList.add('admin-authenticated');
  }

  function showLogin(){
    document.body.classList.remove('admin-authenticated');
  }

  if(logoutButton){
    logoutButton.addEventListener('click', () => {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
      showLogin();
      location.reload();
    });
  }

  if(sessionStorage.getItem(ADMIN_AUTH_KEY) === 'yes'){
    showAdmin();
    return true;
  }

  showLogin();

  if(loginForm){
    loginForm.addEventListener('submit', e => {
      e.preventDefault();

      const data = Object.fromEntries(new FormData(loginForm).entries());
      const username = String(data.username || '').trim();
      const password = String(data.password || '').trim();

      if(username === ADMIN_USERNAME && password === ADMIN_PASSWORD){
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'yes');
        if(loginError) loginError.hidden = true;
        showAdmin();
        initAdmin();
      } else {
        if(loginError) loginError.hidden = false;
      }
    });
  }

  return false;
}

function initAdmin(){
  const productForm = document.getElementById('productForm');
  if(!productForm) return;
  const settingsForm = document.getElementById('settingsForm');
  const rows = document.getElementById('adminProductRows');
  const formTitle = document.querySelector('#products .admin-card-head h2');
  const submitButton = productForm.querySelector('button[type="submit"]');
  let editingProductId = null;

  if(!document.getElementById('cancelEditProduct')){
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.id = 'cancelEditProduct';
    cancelBtn.className = 'btn btn-soft';
    cancelBtn.textContent = 'Batal Edit';
    cancelBtn.style.display = 'none';
    submitButton.insertAdjacentElement('afterend', cancelBtn);
    cancelBtn.addEventListener('click', resetProductFormMode);
  }
  const cancelEditButton = document.getElementById('cancelEditProduct');

  const settings = getSettings();
  Object.entries(settings).forEach(([key,val]) => { if(settingsForm.elements[key]) settingsForm.elements[key].value = val; });

  function setProductFormMode(product){
    editingProductId = product.id;
    Object.entries(product).forEach(([key,val]) => {
      if(productForm.elements[key] && productForm.elements[key].type !== 'checkbox') productForm.elements[key].value = val || '';
    });
    if(productForm.elements.active) productForm.elements.active.checked = product.active !== false;
    if(formTitle) formTitle.textContent = 'Edit Jenis Genteng';
    if(submitButton) submitButton.textContent = 'Update Produk';
    if(cancelEditButton) cancelEditButton.style.display = 'inline-flex';
    productForm.scrollIntoView({behavior:'smooth', block:'start'});
  }

  function resetProductFormMode(){
    editingProductId = null;
    productForm.reset();
    if(productForm.elements.active) productForm.elements.active.checked = true;
    if(formTitle) formTitle.textContent = 'Input Jenis Genteng Baru';
    if(submitButton) submitButton.textContent = 'Simpan Produk';
    if(cancelEditButton) cancelEditButton.style.display = 'none';
  }

  function renderAdmin(){
    const products = getProducts();
    const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];
    text('adminBrandCount', brands.length);
    text('adminProductCount', products.length);
    text('adminActiveCount', products.filter(p => p.active !== false).length);

    rows.innerHTML = products.map(p => `<tr>
      <td><strong>${escapeHtml(p.name)}</strong><br><small>${escapeHtml(p.color || '-')} · ${escapeHtml(p.price || 'Hubungi Admin')}</small></td>
      <td>${escapeHtml(p.brand)}</td>
      <td>${escapeHtml(p.category)}</td>
      <td>${getTilesPerM2(p) ? formatNumber(getTilesPerM2(p)) + ' pcs/m²' : '-'}</td>
      <td>${p.active !== false ? '<span class="pill">Aktif</span>' : '<span class="pill">Draft</span>'}</td>
      <td>
        <div class="table-actions">
          <button class="small-btn" data-edit="${escapeAttr(p.id)}">Edit</button>
          <button class="small-btn" data-toggle="${escapeAttr(p.id)}">${p.active !== false ? 'Draft' : 'Aktifkan'}</button>
          <button class="small-btn danger" data-delete="${escapeAttr(p.id)}">Hapus</button>
        </div>
      </td>
    </tr>`).join('');

    rows.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => {
      const product = getProducts().find(p => p.id === btn.dataset.edit);
      if(product) setProductFormMode(product);
    }));

    rows.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => {
      if(!confirm('Hapus produk ini?')) return;
      saveProducts(getProducts().filter(p => p.id !== btn.dataset.delete));
      if(editingProductId === btn.dataset.delete) resetProductFormMode();
      renderAdmin();
    }));

    rows.querySelectorAll('[data-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const updated = getProducts().map(p => p.id === btn.dataset.toggle ? {...p, active: p.active === false} : p);
      saveProducts(updated);
      renderAdmin();
    }));
  }

  productForm.addEventListener('submit', e => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(productForm).entries());
    data.tilesPerM2 = String(data.tilesPerM2 || '').replace(',', '.').trim();
    data.active = productForm.elements.active.checked;

    const products = getProducts();

    if(editingProductId){
      const updated = products.map(p => p.id === editingProductId ? {...p, ...data, id: editingProductId} : p);
      saveProducts(updated);
      resetProductFormMode();
      renderAdmin();
      alert('Produk berhasil diupdate.');
      return;
    }

    products.unshift({id:cryptoId(), ...data});
    saveProducts(products);
    resetProductFormMode();
    renderAdmin();
    alert('Produk berhasil disimpan di demo localStorage.');
  });

  settingsForm.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(settingsForm).entries());
    saveSettings(data);
    alert('Setting berhasil disimpan. Buka halaman website untuk melihat perubahan.');
  });

  document.getElementById('resetDemo').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    location.reload();
  });

  renderAdmin();
}

function text(id,value){ const el=document.getElementById(id); if(el) el.textContent=value; }
function setHref(id,value){ const el=document.getElementById(id); if(el) el.href=value; }
function escapeHtml(str=''){ return String(str).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function escapeAttr(str=''){ return escapeHtml(str); }

document.addEventListener('DOMContentLoaded', () => { initPublic(); /* initProductCompare disabled for rescue */ if(initAdminAuth()) initAdmin(); });


document.addEventListener('DOMContentLoaded', () => {
  setTimeout(initAdminDashboardPolish, 150);
});


/* Admin dashboard auto-refresh wrappers */
const __pdOriginalSaveProducts = saveProducts;
saveProducts = function(products){
  __pdOriginalSaveProducts(products);
  setTimeout(initAdminDashboardPolish, 50);
};

const __pdOriginalSaveSettings = saveSettings;
saveSettings = function(settings){
  __pdOriginalSaveSettings(settings);
  setTimeout(initAdminDashboardPolish, 50);
};

if(typeof saveQuoteLeads === 'function'){
  const __pdOriginalSaveQuoteLeads = saveQuoteLeads;
  saveQuoteLeads = function(leads){
    __pdOriginalSaveQuoteLeads(leads);
    setTimeout(initAdminDashboardPolish, 50);
  };
}


document.addEventListener('DOMContentLoaded', () => {
  setTimeout(initQuoteLeadPolishTools, 200);
});


/* Demo dummy quotation leads */
const QUOTE_LEADS_SEEDED_KEY = 'pd_sentra_atap_quote_leads_seeded_v1';

function seedDummyQuoteLeadsOnce(){
  if(typeof getQuoteLeads !== 'function' || typeof saveQuoteLeads !== 'function') return;
  if(localStorage.getItem(QUOTE_LEADS_SEEDED_KEY) === 'yes') return;

  const current = getQuoteLeads();
  if(current.length > 0){
    localStorage.setItem(QUOTE_LEADS_SEEDED_KEY, 'yes');
    return;
  }

  const products = getProducts();
  const findProduct = (keyword) => {
    const key = String(keyword || '').toLowerCase();
    const found = products.find(p => `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(key));
    return found ? found.id : (products[0] ? products[0].id : '');
  };

  const now = Date.now();
  const dummyLeads = [
    {
      id: cryptoId(),
      createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
      status: 'Baru',
      customerName: 'Bapak Hendra',
      customerWhatsapp: '081284650123',
      projectLocation: 'Cipinang Cempedak, Jakarta Timur',
      productId: findProduct('beton'),
      area: '120',
      needType: 'Renovasi atap',
      urgency: 'Butuh bulan ini',
      attachmentName: 'foto-rangka-atap.jpg',
      notes: 'Ingin genteng warna hitam/charcoal. Mohon bantu hitungkan kebutuhan genteng dan nok.',
    },
    {
      id: cryptoId(),
      createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
      status: 'Dihubungi',
      customerName: 'Ibu Rina',
      customerWhatsapp: '081298773455',
      projectLocation: 'Jatinegara, Jakarta Timur',
      productId: findProduct('keramik'),
      area: '85',
      needType: 'Bangun baru',
      urgency: 'Siap beli jika cocok',
      attachmentName: 'denah-rumah.pdf',
      notes: 'Mencari genteng keramik warna natural/brown untuk rumah 2 lantai.',
    },
    {
      id: cryptoId(),
      createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
      status: 'Baru',
      customerName: 'Pak Agus',
      customerWhatsapp: '085712340998',
      projectLocation: 'Bekasi Timur',
      productId: findProduct('tanah liat'),
      area: '150',
      needType: 'Bangun baru',
      urgency: 'Butuh minggu ini',
      attachmentName: '',
      notes: 'Butuh rekomendasi genteng tanah liat dan estimasi ongkos kirim ke Bekasi.',
    },
    {
      id: cryptoId(),
      createdAt: new Date(now - 1000 * 60 * 360).toISOString(),
      status: 'Deal',
      customerName: 'CV Maju Bangun',
      customerWhatsapp: '081377880221',
      projectLocation: 'Depok',
      productId: findProduct('metal'),
      area: '240',
      needType: 'Tambah stok proyek',
      urgency: 'Butuh minggu ini',
      attachmentName: 'site-plan-proyek.pdf',
      notes: 'Untuk proyek renovasi cepat, pertimbangkan genteng metal ringan dan aksesoris lengkap.',
    },
    {
      id: cryptoId(),
      createdAt: new Date(now - 1000 * 60 * 720).toISOString(),
      status: 'Baru',
      customerName: 'Ibu Maya',
      customerWhatsapp: '082112221909',
      projectLocation: 'Rawamangun, Jakarta Timur',
      productId: findProduct('nok'),
      area: '60',
      needType: 'Konsultasi pilihan genteng',
      urgency: 'Masih survei',
      attachmentName: 'foto-atap-lama.jpg',
      notes: 'Ingin konsultasi penggantian nok dan beberapa genteng yang pecah.',
    }
  ].map(lead => ({
    ...lead,
    message: buildQuoteMessage ? buildQuoteMessage(lead) : ''
  }));

  saveQuoteLeads(dummyLeads);
  localStorage.setItem(QUOTE_LEADS_SEEDED_KEY, 'yes');

  if(typeof initQuoteLeadAdmin === 'function') setTimeout(initQuoteLeadAdmin, 50);
  if(typeof initAdminDashboardPolish === 'function') setTimeout(initAdminDashboardPolish, 80);
  if(typeof initQuoteLeadPolishTools === 'function') setTimeout(initQuoteLeadPolishTools, 100);
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(seedDummyQuoteLeadsOnce, 250);
});


/* PD_SENTRA_ATAP_PRODUCTION_API_BRIDGE */
(function(){
  const API_BASE = '/api';
  const ADMIN_TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';

  const PRODUCT_KEY = (typeof STORAGE_KEY !== 'undefined') ? STORAGE_KEY : 'pd_sentra_atap_products_v1';
  const SETTING_KEY = (typeof SETTINGS_KEY !== 'undefined') ? SETTINGS_KEY : 'pd_sentra_atap_settings_v1';
  const LEADS_KEY = (typeof QUOTE_LEADS_KEY !== 'undefined') ? QUOTE_LEADS_KEY : 'pd_sentra_atap_quote_leads_v1';

  let apiSyncing = false;
  let apiBootstrapped = false;
  let apiProductCache = [];
  let apiLeadCache = [];
  let apiSettingCache = null;

  function token(){
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  }

  function isNumericId(id){
    return /^\d+$/.test(String(id || ''));
  }

  function normalizeProduct(product){
    return {
      id: product.id != null ? String(product.id) : cryptoId(),
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || '',
      color: product.color || '',
      price: product.price || 'Hubungi Admin',
      size: product.size || '',
      coverage: product.coverage || '',
      tilesPerM2: String(product.tilesPerM2 ?? product.tiles_per_m2 ?? ''),
      description: product.description || '',
      image: product.image || '',
      active: product.active !== false
    };
  }

  function productPayload(product){
    return {
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || '',
      color: product.color || '',
      price: product.price || 'Hubungi Admin',
      size: product.size || '',
      coverage: product.coverage || '',
      tilesPerM2: String(product.tilesPerM2 ?? product.tiles_per_m2 ?? ''),
      description: product.description || '',
      image: product.image || '',
      active: product.active !== false
    };
  }

  function normalizeSetting(setting){
    return {
      storeName: setting.storeName ?? setting.store_name ?? 'PD Sentra Atap',
      whatsapp: setting.whatsapp || '',
      address: setting.address || '',
      mapEmbed: setting.mapEmbed ?? setting.map_embed ?? '',
      contactHeadline: setting.contactHeadline ?? setting.contact_headline ?? ''
    };
  }

  function normalizeLead(lead){
    return {
      id: lead.id != null ? String(lead.id) : cryptoId(),
      createdAt: lead.createdAt ?? lead.created_at ?? new Date().toISOString(),
      status: lead.status || 'Baru',
      customerName: lead.customerName ?? lead.customer_name ?? '',
      customerWhatsapp: lead.customerWhatsapp ?? lead.customer_whatsapp ?? '',
      projectLocation: lead.projectLocation ?? lead.project_location ?? '',
      productId: lead.productId != null ? String(lead.productId) : (lead.product_id != null ? String(lead.product_id) : ''),
      area: lead.area || '',
      needType: lead.needType ?? lead.need_type ?? '',
      urgency: lead.urgency || '',
      attachmentName: lead.attachmentName ?? lead.attachment_name ?? '',
      notes: lead.notes || '',
      message: lead.message || ''
    };
  }

  function leadPayload(lead){
    return {
      customerName: lead.customerName || '',
      customerWhatsapp: lead.customerWhatsapp || '',
      projectLocation: lead.projectLocation || '',
      productId: isNumericId(lead.productId) ? Number(lead.productId) : null,
      area: String(lead.area || ''),
      needType: lead.needType || '',
      urgency: lead.urgency || '',
      attachmentName: lead.attachmentName || '',
      notes: lead.notes || '',
      message: lead.message || ''
    };
  }

  function sameJson(a, b){
    return JSON.stringify(a || {}) === JSON.stringify(b || {});
  }

  async function apiFetch(path, options = {}){
    const headers = Object.assign({}, options.headers || {});
    if(options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if(token()) headers['Authorization'] = 'Bearer ' + token();

    const response = await fetch(API_BASE + path, Object.assign({}, options, {headers}));
    if(!response.ok){
      const text = await response.text().catch(() => '');
      throw new Error(`${response.status} ${response.statusText} ${path} ${text}`);
    }
    if(response.status === 204) return null;
    return await response.json();
  }

  function writeLocalProducts(products){
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products.map(normalizeProduct)));
  }

  function writeLocalSettings(setting){
    localStorage.setItem(SETTING_KEY, JSON.stringify(normalizeSetting(setting)));
  }

  function writeLocalLeads(leads){
    localStorage.setItem(LEADS_KEY, JSON.stringify(leads.map(normalizeLead)));
  }

  async function loadPublicFromApi(){
    const [settings, products] = await Promise.all([
      apiFetch('/public/settings'),
      apiFetch('/public/products')
    ]);

    const normalizedProducts = products.map(normalizeProduct);
    const normalizedSettings = normalizeSetting(settings);

    apiProductCache = normalizedProducts;
    apiSettingCache = normalizedSettings;

    apiSyncing = true;
    writeLocalProducts(normalizedProducts);
    writeLocalSettings(normalizedSettings);
    apiSyncing = false;
  }

  async function loadAdminFromApi(){
    if(!token()){
      await loadPublicFromApi();
      return;
    }

    const [settings, products, leads] = await Promise.all([
      apiFetch('/admin/settings'),
      apiFetch('/admin/products'),
      apiFetch('/admin/leads')
    ]);

    const normalizedProducts = products.map(normalizeProduct);
    const normalizedSettings = normalizeSetting(settings);
    const normalizedLeads = leads.map(normalizeLead);

    apiProductCache = normalizedProducts;
    apiSettingCache = normalizedSettings;
    apiLeadCache = normalizedLeads;

    apiSyncing = true;
    writeLocalProducts(normalizedProducts);
    writeLocalSettings(normalizedSettings);
    writeLocalLeads(normalizedLeads);
    apiSyncing = false;
  }

  function refreshUiSoon(){
    setTimeout(() => {
      try { if(typeof initPublic === 'function') initPublic(); } catch(e){ console.warn('initPublic refresh skipped', e); }
      try { if(typeof initQuotationForm === 'function') initQuotationForm(); } catch(e){ console.warn('initQuotationForm refresh skipped', e); }
      try { if(typeof initAdminDashboardPolish === 'function') initAdminDashboardPolish(); } catch(e){ console.warn('dashboard refresh skipped', e); }
      try { if(typeof initQuoteLeadAdmin === 'function') initQuoteLeadAdmin(); } catch(e){ console.warn('lead admin refresh skipped', e); }
      try { if(typeof initQuoteLeadPolishTools === 'function') initQuoteLeadPolishTools(); } catch(e){ console.warn('lead tools refresh skipped', e); }
    }, 80);
  }

  async function syncProductsToApi(nextProducts){
    if(apiSyncing || !token()) return;

    const previous = apiProductCache.map(normalizeProduct);
    const next = nextProducts.map(normalizeProduct);

    const previousById = new Map(previous.map(p => [String(p.id), p]));
    const nextById = new Map(next.map(p => [String(p.id), p]));

    for(const prev of previous){
      if(isNumericId(prev.id) && !nextById.has(String(prev.id))){
        await apiFetch(`/admin/products/${prev.id}`, {method:'DELETE'});
      }
    }

    for(const product of next){
      const currentPayload = productPayload(product);

      if(isNumericId(product.id)){
        const oldProduct = previousById.get(String(product.id));
        if(!oldProduct || !sameJson(productPayload(oldProduct), currentPayload)){
          await apiFetch(`/admin/products/${product.id}`, {
            method:'PATCH',
            body: JSON.stringify(currentPayload)
          });
        }
      } else {
        await apiFetch('/admin/products', {
          method:'POST',
          body: JSON.stringify(currentPayload)
        });
      }
    }

    await loadAdminFromApi();
    refreshUiSoon();
  }

  async function syncSettingsToApi(setting){
    if(apiSyncing || !token()) return;

    const payload = normalizeSetting(setting);
    if(apiSettingCache && sameJson(apiSettingCache, payload)) return;

    await apiFetch('/admin/settings', {
      method:'PUT',
      body: JSON.stringify(payload)
    });

    await loadAdminFromApi();
    refreshUiSoon();
  }

  async function syncLeadsToApi(nextLeads){
    if(apiSyncing) return;

    const previous = apiLeadCache.map(normalizeLead);
    const next = nextLeads.map(normalizeLead);

    const previousById = new Map(previous.map(l => [String(l.id), l]));
    const nextById = new Map(next.map(l => [String(l.id), l]));

    if(token()){
      for(const prev of previous){
        if(isNumericId(prev.id) && !nextById.has(String(prev.id))){
          await apiFetch(`/admin/leads/${prev.id}`, {method:'DELETE'});
        }
      }
    }

    for(const lead of next){
      if(isNumericId(lead.id)){
        if(!token()) continue;
        const oldLead = previousById.get(String(lead.id));
        if(!oldLead) continue;

        if(oldLead.status !== lead.status || oldLead.notes !== lead.notes){
          await apiFetch(`/admin/leads/${lead.id}`, {
            method:'PATCH',
            body: JSON.stringify({status: lead.status, notes: lead.notes})
          });
        }
      } else {
        await apiFetch('/public/leads', {
          method:'POST',
          body: JSON.stringify(leadPayload(lead))
        });
      }
    }

    if(token()){
      await loadAdminFromApi();
    }
    refreshUiSoon();
  }

  function installSaveWrappers(){
    if(window.__pdApiBridgeWrappersInstalled) return;
    window.__pdApiBridgeWrappersInstalled = true;

    if(typeof saveProducts === 'function'){
      const originalSaveProducts = saveProducts;
      saveProducts = function(products){
        originalSaveProducts(products);
        if(!apiSyncing){
          syncProductsToApi(products).catch(err => console.error('API product sync failed:', err));
        }
      };
    }

    if(typeof saveSettings === 'function'){
      const originalSaveSettings = saveSettings;
      saveSettings = function(settings){
        originalSaveSettings(settings);
        if(!apiSyncing){
          syncSettingsToApi(settings).catch(err => console.error('API setting sync failed:', err));
        }
      };
    }

    if(typeof saveQuoteLeads === 'function'){
      const originalSaveQuoteLeads = saveQuoteLeads;
      saveQuoteLeads = function(leads){
        originalSaveQuoteLeads(leads);
        if(!apiSyncing){
          syncLeadsToApi(leads).catch(err => console.error('API lead sync failed:', err));
        }
      };
    }
  }

  function installApiLoginCapture(){
    document.addEventListener('submit', async (event) => {
      const form = event.target;
      if(!form || form.id !== 'adminLoginForm') return;

      const data = Object.fromEntries(new FormData(form).entries());
      try{
        const result = await apiFetch('/auth/login', {
          method:'POST',
          body: JSON.stringify({
            username: String(data.username || '').trim(),
            password: String(data.password || '').trim()
          })
        });

        sessionStorage.setItem(ADMIN_TOKEN_KEY, result.token);
        setTimeout(async () => {
          await loadAdminFromApi();
          refreshUiSoon();
        }, 150);
      } catch(error){
        console.error('API login failed:', error);
      }
    }, true);
  }

  async function bootstrapApiBridge(){
    installSaveWrappers();
    installApiLoginCapture();

    // Disable old demo dummy seed in production API mode.
    try{
      if(typeof seedDummyQuoteLeadsOnce === 'function'){
        seedDummyQuoteLeadsOnce = function(){ return; };
      }
    } catch(e){}

    try{
      if(token()){
        await loadAdminFromApi();
      } else {
        await loadPublicFromApi();
      }

      apiBootstrapped = true;
      document.documentElement.classList.add('pd-api-ready');
      refreshUiSoon();
      console.info('PD Sentra Atap API bridge ready');
    } catch(error){
      console.error('PD Sentra Atap API bridge failed:', error);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(bootstrapApiBridge, 350);
  });

  window.PDSentraAtapApiBridge = {
    reloadPublic: loadPublicFromApi,
    reloadAdmin: loadAdminFromApi,
    syncProductsToApi,
    syncSettingsToApi,
    syncLeadsToApi
  };
})();


/* FIX_QUOTATION_PRODUCT_DROPDOWN_FROM_API */
(function(){
  const API_BASE = '/api';

  function normalizeProductForQuote(product){
    return {
      id: product.id != null ? String(product.id) : '',
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || '',
      color: product.color || '',
      price: product.price || 'Hubungi Admin',
      size: product.size || '',
      coverage: product.coverage || '',
      tilesPerM2: String(product.tilesPerM2 ?? product.tiles_per_m2 ?? ''),
      description: product.description || '',
      image: product.image || '',
      active: product.active !== false
    };
  }

  function safeEscape(value){
    if(typeof escapeHtml === 'function') return escapeHtml(value);
    return String(value ?? '').replace(/[&<>"']/g, c => ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c]));
  }

  function saveProductsCache(products){
    try{
      const key = (typeof STORAGE_KEY !== 'undefined') ? STORAGE_KEY : 'pd_sentra_atap_products_v1';
      localStorage.setItem(key, JSON.stringify(products));
    } catch(error){
      console.warn('Could not cache quote products:', error);
    }
  }

  function populateQuoteProductSelect(products){
    const select = document.getElementById('quoteProduct');
    if(!select) return;

    const currentValue = select.value;
    const activeProducts = products.filter(p => p.active !== false);

    select.innerHTML =
      '<option value="">Pilih produk / konsultasi umum</option>' +
      activeProducts.map(p => {
        const label = `${p.brand || '-'} - ${p.name || '-'}`;
        return `<option value="${safeEscape(p.id)}">${safeEscape(label)}</option>`;
      }).join('');

    if(currentValue && activeProducts.some(p => String(p.id) === String(currentValue))){
      select.value = currentValue;
    }

    select.dataset.apiLoaded = 'yes';
  }

  async function refreshQuoteProductsFromApi(){
    const select = document.getElementById('quoteProduct');
    if(!select) return;

    try{
      const response = await fetch(`${API_BASE}/public/products`, {cache:'no-store'});
      if(!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      const products = Array.isArray(data) ? data.map(normalizeProductForQuote) : [];

      if(products.length){
        saveProductsCache(products);
        populateQuoteProductSelect(products);

        if(typeof initQuotationForm === 'function'){
          setTimeout(() => {
            try { initQuotationForm(); } catch(error) { console.warn('initQuotationForm refresh skipped:', error); }
          }, 50);
        }

        console.info('Quotation product dropdown loaded from API:', products.length);
      } else {
        console.warn('Quotation product API returned empty list');
      }
    } catch(error){
      console.error('Failed to load quotation products from API:', error);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(refreshQuoteProductsFromApi, 150);
    setTimeout(refreshQuoteProductsFromApi, 700);
    setTimeout(refreshQuoteProductsFromApi, 1500);
  });

  window.refreshQuoteProductsFromApi = refreshQuoteProductsFromApi;
})();


/* FORCE_ADMIN_LEADS_FROM_API */
(function(){
  const API_BASE = '/api';
  const ADMIN_TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';
  const LEGACY_ADMIN_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';

  async function apiLoginIfNeeded(){
    let token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if(token) return token;

    // Compatibility for old static admin session.
    if(sessionStorage.getItem(LEGACY_ADMIN_AUTH_KEY) !== 'yes') return '';

    const response = await fetch(API_BASE + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({username:'admin', password:'SentraAtap2026'})
    });

    if(!response.ok) throw new Error('Admin API login failed');

    const data = await response.json();
    sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    return data.token;
  }

  function escapeLeadText(value){
    if(typeof escapeHtml === 'function') return escapeHtml(value || '');
    return String(value || '').replace(/[&<>"']/g, c => ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c]));
  }

  async function forceLoadAdminLeads(){
    const dashboardLeadBox = document.getElementById('dashLatestLeads');
    const leadRows = document.getElementById('quoteLeadRows');

    if(!dashboardLeadBox && !leadRows) return;

    try{
      const token = await apiLoginIfNeeded();
      if(!token) return;

      const response = await fetch(API_BASE + '/admin/leads', {
        headers:{'Authorization':'Bearer ' + token},
        cache:'no-store'
      });

      if(!response.ok) throw new Error('Load leads failed: HTTP ' + response.status);

      const leads = await response.json();

      // Sync to legacy localStorage so old dashboard counters/table can read it too.
      try{
        localStorage.setItem('pd_sentra_atap_quote_leads_v1', JSON.stringify(leads.map(l => ({
          id:String(l.id),
          createdAt:l.created_at || l.createdAt || new Date().toISOString(),
          status:l.status || 'Baru',
          customerName:l.customerName || l.customer_name || '',
          customerWhatsapp:l.customerWhatsapp || l.customer_whatsapp || '',
          projectLocation:l.projectLocation || l.project_location || '',
          productId:l.productId || l.product_id || '',
          area:l.area || '',
          needType:l.needType || l.need_type || '',
          urgency:l.urgency || '',
          attachmentName:l.attachmentName || l.attachment_name || '',
          notes:l.notes || '',
          message:l.message || ''
        }))));
      }catch(e){}

      if(typeof initAdminDashboardPolish === 'function') {
        try { initAdminDashboardPolish(); } catch(e){}
      }
      if(typeof initQuoteLeadAdmin === 'function') {
        try { initQuoteLeadAdmin(); } catch(e){}
      }

      // Direct render latest leads fallback.
      if(dashboardLeadBox){
        const latest = leads.slice(0, 5);
        if(!latest.length){
          dashboardLeadBox.innerHTML = '<p class="empty-admin-state">Belum ada lead penawaran.</p>';
        } else {
          dashboardLeadBox.innerHTML = latest.map(lead => {
            const name = lead.customerName || lead.customer_name || '-';
            const location = lead.projectLocation || lead.project_location || '-';
            const status = lead.status || 'Baru';
            const createdRaw = lead.created_at || lead.createdAt;
            const created = createdRaw ? new Date(createdRaw).toLocaleString('id-ID') : '-';
            const area = lead.area ? `${lead.area} m²` : 'Luas belum diisi';
            return `<article>
              <div>
                <strong>${escapeLeadText(name)}</strong>
                <span>${escapeLeadText(created)} · ${escapeLeadText(area)}</span>
                <small>${escapeLeadText(location)}</small>
              </div>
              <em>${escapeLeadText(status)}</em>
            </article>`;
          }).join('');
        }
      }

      console.info('Admin leads loaded from API:', leads.length);
    } catch(error){
      console.error('Force admin leads API load failed:', error);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(forceLoadAdminLeads, 300);
    setTimeout(forceLoadAdminLeads, 1000);
    setTimeout(forceLoadAdminLeads, 2000);
  });

  window.forceLoadAdminLeads = forceLoadAdminLeads;
})();


/* LEAD_DETAIL_MODAL_API */
(function(){
  const API_BASE = '/api';
  const ADMIN_TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';
  const LEGACY_ADMIN_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';

  let leadDetailState = {
    leads: [],
    products: [],
    activeLead: null,
    bound: false
  };

  function esc(value){
    if(typeof escapeHtml === 'function') return escapeHtml(value || '');
    return String(value || '').replace(/[&<>"']/g, c => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));
  }

  function cleanPhone(raw){
    let clean = String(raw || '').replace(/[^0-9]/g, '');
    if(clean.startsWith('0')) clean = '62' + clean.slice(1);
    return clean;
  }

  function waHref(phone, message){
    const clean = cleanPhone(phone);
    return clean ? `https://wa.me/${clean}?text=${encodeURIComponent(message || '')}` : '#';
  }

  function normalizeLead(lead){
    return {
      id: String(lead.id || ''),
      createdAt: lead.createdAt || lead.created_at || '',
      status: lead.status || 'Baru',
      customerName: lead.customerName || lead.customer_name || '',
      customerWhatsapp: lead.customerWhatsapp || lead.customer_whatsapp || '',
      projectLocation: lead.projectLocation || lead.project_location || '',
      productId: lead.productId != null ? String(lead.productId) : (lead.product_id != null ? String(lead.product_id) : ''),
      area: lead.area || '',
      needType: lead.needType || lead.need_type || '',
      urgency: lead.urgency || '',
      attachmentName: lead.attachmentName || lead.attachment_name || '',
      notes: lead.notes || '',
      message: lead.message || ''
    };
  }

  function normalizeProduct(product){
    return {
      id: String(product.id || ''),
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || '',
      color: product.color || '',
      price: product.price || 'Hubungi Admin'
    };
  }

  function productLabel(productId){
    const product = leadDetailState.products.find(p => String(p.id) === String(productId));
    return product ? `${product.brand} - ${product.name}` : 'Konsultasi umum';
  }

  function statusBadge(status){
    const value = status || 'Baru';
    const cls = value === 'Dihubungi' ? 'lead-contacted'
      : value === 'Deal' ? 'lead-won'
      : value === 'Batal' ? 'lead-lost'
      : '';
    return `<span class="pill ${cls}">${esc(value)}</span>`;
  }

  async function apiLoginIfNeeded(){
    let token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if(token) return token;

    if(sessionStorage.getItem(LEGACY_ADMIN_AUTH_KEY) !== 'yes') return '';

    const response = await fetch(API_BASE + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({username:'admin', password:'SentraAtap2026'})
    });

    if(!response.ok) throw new Error('Admin API login failed');

    const data = await response.json();
    sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    return data.token;
  }

  async function apiFetch(path, options = {}){
    const token = await apiLoginIfNeeded();
    const headers = Object.assign({}, options.headers || {});
    if(options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if(token) headers['Authorization'] = 'Bearer ' + token;

    const response = await fetch(API_BASE + path, Object.assign({}, options, {headers, cache:'no-store'}));
    if(!response.ok){
      const body = await response.text().catch(() => '');
      throw new Error(`API ${response.status}: ${body}`);
    }
    return await response.json();
  }

  async function loadLeadDetailData(){
    const [leads, products] = await Promise.all([
      apiFetch('/admin/leads'),
      apiFetch('/admin/products')
    ]);

    leadDetailState.leads = Array.isArray(leads) ? leads.map(normalizeLead) : [];
    leadDetailState.products = Array.isArray(products) ? products.map(normalizeProduct) : [];

    try{
      localStorage.setItem('pd_sentra_atap_quote_leads_v1', JSON.stringify(leadDetailState.leads));
    }catch(e){}

    return leadDetailState.leads;
  }

  function updateLeadCounters(leads){
    const set = (id, value) => {
      const el = document.getElementById(id);
      if(el) el.textContent = value;
    };

    set('quoteLeadTotal', leads.length);
    set('quoteLeadNew', leads.filter(l => (l.status || 'Baru') === 'Baru').length);
    set('quoteLeadFollowed', leads.filter(l => l.status === 'Dihubungi').length);
    set('quoteLeadWon', leads.filter(l => l.status === 'Deal').length);
    set('dashTotalLeads', leads.length);
    set('dashNewLeads', leads.filter(l => (l.status || 'Baru') === 'Baru').length);
  }

  function renderLeadTable(leads){
    const rows = document.getElementById('quoteLeadRows');
    if(!rows) return;

    if(!leads.length){
      rows.innerHTML = '<tr><td colspan="5"><div class="empty-admin-state">Belum ada lead penawaran.</div></td></tr>';
      return;
    }

    rows.innerHTML = leads.map(lead => {
      const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
      const product = productLabel(lead.productId);
      const message = lead.message || `Halo PD Sentra Atap, saya mau konsultasi penawaran. Nama: ${lead.customerName || '-'}`;
      const href = waHref(lead.customerWhatsapp, message);
      const nextFollowLabel = lead.status === 'Dihubungi' ? 'Belum Follow Up' : 'Sudah Follow Up';
      const nextFollowStatus = lead.status === 'Dihubungi' ? 'Baru' : 'Dihubungi';

      return `<tr data-lead-row="${esc(lead.id)}">
        <td>
          <strong>${esc(lead.customerName || '-')}</strong><br>
          <small>${esc(lead.customerWhatsapp || '-')} · ${esc(created)}</small><br>
          <small>${esc(lead.projectLocation || '-')}</small>
        </td>
        <td>
          <strong>${esc(product)}</strong><br>
          <small>${esc(lead.area ? lead.area + ' m²' : 'Luas belum diisi')}</small>
        </td>
        <td>
          <strong>${esc(lead.needType || '-')}</strong><br>
          <small>${esc(lead.urgency || '-')}</small><br>
          <small>${esc(lead.notes || '')}</small>
        </td>
        <td>${statusBadge(lead.status)}</td>
        <td>
          <div class="table-actions">
            <button class="small-btn" data-open-lead-detail="${esc(lead.id)}" type="button">Detail</button>
            <a class="small-btn" href="${href}" target="_blank" rel="noopener">WA</a>
            <button class="small-btn" data-lead-quick-status="${esc(nextFollowStatus)}" data-lead-id="${esc(lead.id)}" type="button">${esc(nextFollowLabel)}</button>
            <button class="small-btn danger" data-lead-delete-api="${esc(lead.id)}" type="button">Hapus</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  function renderDashboardLatest(leads){
    const wrap = document.getElementById('dashLatestLeads');
    if(!wrap) return;

    const latest = leads.slice(0, 5);

    if(!latest.length){
      wrap.innerHTML = '<p class="empty-admin-state">Belum ada lead penawaran.</p>';
      return;
    }

    wrap.innerHTML = latest.map(lead => {
      const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
      return `<article data-open-lead-detail="${esc(lead.id)}" class="lead-latest-clickable">
        <div>
          <strong>${esc(lead.customerName || '-')}</strong>
          <span>${esc(created)} · ${esc(productLabel(lead.productId))}</span>
          <small>${esc(lead.projectLocation || '-')}</small>
        </div>
        <em>${esc(lead.status || 'Baru')}</em>
      </article>`;
    }).join('');
  }

  async function refreshLeadAdminView(){
    try{
      const leads = await loadLeadDetailData();
      updateLeadCounters(leads);
      renderLeadTable(leads);
      renderDashboardLatest(leads);
      console.info('Lead detail admin view refreshed:', leads.length);
    }catch(error){
      console.error('Refresh lead admin view failed:', error);
    }
  }

  function openLeadDetail(leadId){
    const modal = document.getElementById('leadDetailModal');
    if(!modal) return;

    const lead = leadDetailState.leads.find(l => String(l.id) === String(leadId));
    if(!lead) return;

    leadDetailState.activeLead = lead;

    const title = document.getElementById('leadDetailTitle');
    const subtitle = document.getElementById('leadDetailSubtitle');
    const badge = document.getElementById('leadDetailStatusBadge');
    const wa = document.getElementById('leadDetailWhatsapp');
    const grid = document.getElementById('leadDetailGrid');
    const messageBox = document.getElementById('leadDetailMessage');
    const statusSelect = document.getElementById('leadDetailStatus');
    const notes = document.getElementById('leadDetailNotes');

    const product = productLabel(lead.productId);
    const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
    const message = lead.message || `Halo PD Sentra Atap, saya mau konsultasi penawaran. Nama: ${lead.customerName}`;

    if(title) title.textContent = lead.customerName || 'Detail customer';
    if(subtitle) subtitle.textContent = `${product} · ${created}`;
    if(badge) {
      badge.textContent = lead.status || 'Baru';
      badge.className = 'lead-detail-badge ' + (
        lead.status === 'Dihubungi' ? 'is-contacted' :
        lead.status === 'Deal' ? 'is-won' :
        lead.status === 'Batal' ? 'is-lost' : ''
      );
    }
    if(wa) wa.href = waHref(lead.customerWhatsapp, message);
    if(statusSelect) statusSelect.value = lead.status || 'Baru';
    if(notes) notes.value = lead.notes || '';

    if(grid){
      grid.innerHTML = `
        <div><span>WhatsApp</span><strong>${esc(lead.customerWhatsapp || '-')}</strong></div>
        <div><span>Lokasi Proyek</span><strong>${esc(lead.projectLocation || '-')}</strong></div>
        <div><span>Produk</span><strong>${esc(product)}</strong></div>
        <div><span>Estimasi Luas</span><strong>${esc(lead.area ? lead.area + ' m²' : '-')}</strong></div>
        <div><span>Kebutuhan</span><strong>${esc(lead.needType || '-')}</strong></div>
        <div><span>Target Pembelian</span><strong>${esc(lead.urgency || '-')}</strong></div>
        <div><span>Lampiran</span><strong>${esc(lead.attachmentName || '-')}</strong></div>
        <div><span>Tanggal Masuk</span><strong>${esc(created)}</strong></div>
      `;
    }

    if(messageBox){
      messageBox.innerHTML = `<pre>${esc(message)}</pre>`;
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeLeadDetail(){
    const modal = document.getElementById('leadDetailModal');
    if(!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    leadDetailState.activeLead = null;
  }

  async function patchLeadStatus(leadId, status, notesValue){
    await apiFetch(`/admin/leads/${leadId}`, {
      method:'PATCH',
      body:JSON.stringify({
        status: status,
        notes: notesValue
      })
    });

    await refreshLeadAdminView();

    const updated = leadDetailState.leads.find(l => String(l.id) === String(leadId));
    if(updated){
      openLeadDetail(leadId);
    }
  }

  async function deleteLead(leadId){
    if(!confirm('Hapus lead ini?')) return;

    await apiFetch(`/admin/leads/${leadId}`, {method:'DELETE'});
    closeLeadDetail();
    await refreshLeadAdminView();
  }

  function bindLeadDetailEvents(){
    if(leadDetailState.bound) return;
    leadDetailState.bound = true;

    document.addEventListener('click', async (event) => {
      const openBtn = event.target.closest('[data-open-lead-detail]');
      if(openBtn){
        event.preventDefault();
        const id = openBtn.dataset.openLeadDetail;
        if(!leadDetailState.leads.length) await refreshLeadAdminView();
        openLeadDetail(id);
        return;
      }

      const quickStatus = event.target.closest('[data-lead-quick-status]');
      if(quickStatus){
        event.preventDefault();
        const id = quickStatus.dataset.leadId;
        const status = quickStatus.dataset.leadQuickStatus;
        const lead = leadDetailState.leads.find(l => String(l.id) === String(id));
        await patchLeadStatus(id, status, lead ? lead.notes : '');
        closeLeadDetail();
        return;
      }

      const deleteBtn = event.target.closest('[data-lead-delete-api]');
      if(deleteBtn){
        event.preventDefault();
        await deleteLead(deleteBtn.dataset.leadDeleteApi);
        return;
      }

      if(event.target.id === 'leadDetailBackdrop' || event.target.id === 'leadDetailClose'){
        closeLeadDetail();
        return;
      }

      if(event.target.id === 'leadMarkFollowed'){
        const lead = leadDetailState.activeLead;
        if(!lead) return;
        const notes = document.getElementById('leadDetailNotes');
        await patchLeadStatus(lead.id, 'Dihubungi', notes ? notes.value : lead.notes);
        return;
      }

      if(event.target.id === 'leadMarkNotFollowed'){
        const lead = leadDetailState.activeLead;
        if(!lead) return;
        const notes = document.getElementById('leadDetailNotes');
        await patchLeadStatus(lead.id, 'Baru', notes ? notes.value : lead.notes);
        return;
      }

      if(event.target.id === 'leadDetailSave'){
        const lead = leadDetailState.activeLead;
        if(!lead) return;
        const status = document.getElementById('leadDetailStatus');
        const notes = document.getElementById('leadDetailNotes');
        await patchLeadStatus(lead.id, status ? status.value : lead.status, notes ? notes.value : lead.notes);
        return;
      }
    });

    document.addEventListener('keydown', (event) => {
      if(event.key === 'Escape') closeLeadDetail();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindLeadDetailEvents();
    setTimeout(refreshLeadAdminView, 400);
    setTimeout(refreshLeadAdminView, 1200);
  });

  window.refreshLeadAdminView = refreshLeadAdminView;
  window.openLeadDetail = openLeadDetail;
})();


/* LEAD_DETAIL_MODAL_CLICK_FIX */
(function(){
  const API_BASE = '/api';
  const TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';
  const LEGACY_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';

  let cache = {
    leads: [],
    products: []
  };

  function esc(value){
    return String(value || '').replace(/[&<>"']/g, function(c){
      return {
        '&':'&amp;',
        '<':'&lt;',
        '>':'&gt;',
        '"':'&quot;',
        "'":'&#39;'
      }[c];
    });
  }

  function cleanPhone(raw){
    let clean = String(raw || '').replace(/[^0-9]/g, '');
    if(clean.startsWith('0')) clean = '62' + clean.slice(1);
    return clean;
  }

  function waLink(phone, message){
    const clean = cleanPhone(phone);
    if(!clean) return '#';
    return 'https://wa.me/' + clean + '?text=' + encodeURIComponent(message || '');
  }

  function normalizeLead(lead){
    return {
      id: String(lead.id || ''),
      createdAt: lead.createdAt || lead.created_at || '',
      status: lead.status || 'Baru',
      customerName: lead.customerName || lead.customer_name || '',
      customerWhatsapp: lead.customerWhatsapp || lead.customer_whatsapp || '',
      projectLocation: lead.projectLocation || lead.project_location || '',
      productId: lead.productId != null ? String(lead.productId) : (lead.product_id != null ? String(lead.product_id) : ''),
      area: lead.area || '',
      needType: lead.needType || lead.need_type || '',
      urgency: lead.urgency || '',
      attachmentName: lead.attachmentName || lead.attachment_name || '',
      notes: lead.notes || '',
      message: lead.message || ''
    };
  }

  function normalizeProduct(product){
    return {
      id: String(product.id || ''),
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || ''
    };
  }

  function productLabel(productId){
    const product = cache.products.find(function(p){
      return String(p.id) === String(productId);
    });

    if(product) return (product.brand || '-') + ' - ' + (product.name || '-');

    if(typeof productLabelById === 'function'){
      try { return productLabelById(productId); } catch(e) {}
    }

    return 'Konsultasi umum';
  }

  async function getToken(){
    let token = sessionStorage.getItem(TOKEN_KEY);
    if(token) return token;

    if(sessionStorage.getItem(LEGACY_AUTH_KEY) !== 'yes'){
      return '';
    }

    const response = await fetch(API_BASE + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        username:'admin',
        password:'SentraAtap2026'
      })
    });

    if(!response.ok) throw new Error('Admin API login failed');

    const data = await response.json();
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return data.token;
  }

  async function api(path, options){
    options = options || {};
    const token = await getToken();

    const headers = Object.assign({}, options.headers || {});
    if(options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if(token) headers.Authorization = 'Bearer ' + token;

    const response = await fetch(API_BASE + path, Object.assign({}, options, {
      headers: headers,
      cache: 'no-store'
    }));

    if(!response.ok){
      const body = await response.text().catch(function(){ return ''; });
      throw new Error('API error ' + response.status + ': ' + body);
    }

    return await response.json();
  }

  function loadLocalLeads(){
    try{
      const raw = localStorage.getItem('pd_sentra_atap_quote_leads_v1');
      const data = JSON.parse(raw || '[]');
      return Array.isArray(data) ? data.map(normalizeLead) : [];
    }catch(e){
      return [];
    }
  }

  async function loadData(){
    try{
      const result = await Promise.all([
        api('/admin/leads'),
        api('/admin/products')
      ]);

      cache.leads = Array.isArray(result[0]) ? result[0].map(normalizeLead) : [];
      cache.products = Array.isArray(result[1]) ? result[1].map(normalizeProduct) : [];

      try{
        localStorage.setItem('pd_sentra_atap_quote_leads_v1', JSON.stringify(cache.leads));
      }catch(e){}

      return cache.leads;
    }catch(error){
      console.error('Load lead detail data failed, using local fallback:', error);
      cache.leads = loadLocalLeads();
      return cache.leads;
    }
  }

  function ensureModal(){
    let modal = document.getElementById('leadDetailModal');

    if(modal) return modal;

    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<div class="lead-detail-modal" id="leadDetailModal" aria-hidden="true">' +
        '<div class="lead-detail-backdrop" id="leadDetailBackdrop"></div>' +
        '<div class="lead-detail-card" role="dialog" aria-modal="true" aria-label="Detail Lead Penawaran">' +
          '<button class="modal-close lead-detail-close" id="leadDetailClose" type="button">×</button>' +
          '<div class="lead-detail-head">' +
            '<p class="eyebrow">Detail Lead Penawaran</p>' +
            '<h2 id="leadDetailTitle">Detail customer</h2>' +
            '<p id="leadDetailSubtitle">Lihat kebutuhan customer dan update status follow-up.</p>' +
          '</div>' +
          '<div class="lead-detail-status-row">' +
            '<span class="lead-detail-badge" id="leadDetailStatusBadge">Baru</span>' +
            '<a class="btn btn-primary" id="leadDetailWhatsapp" href="#" target="_blank" rel="noopener">Chat WhatsApp</a>' +
          '</div>' +
          '<div class="lead-detail-grid" id="leadDetailGrid"></div>' +
          '<div class="lead-detail-message"><h3>Pesan / Catatan Customer</h3><div id="leadDetailMessage"></div></div>' +
          '<div class="lead-detail-followup">' +
            '<label>Status Follow-up<select id="leadDetailStatus"><option value="Baru">Baru / Belum Follow Up</option><option value="Dihubungi">Dihubungi / Sudah Follow Up</option><option value="Deal">Deal</option><option value="Batal">Batal</option></select></label>' +
            '<label>Catatan Follow-up Admin<textarea id="leadDetailNotes" rows="4"></textarea></label>' +
            '<div class="lead-detail-actions">' +
              '<button class="btn btn-soft" id="leadMarkNotFollowed" type="button">Tandai Belum Follow Up</button>' +
              '<button class="btn btn-dark" id="leadMarkFollowed" type="button">Tandai Sudah Follow Up</button>' +
              '<button class="btn btn-primary" id="leadDetailSave" type="button">Simpan Update</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrapper.firstElementChild);
    return document.getElementById('leadDetailModal');
  }

  function setText(id, value){
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  }

  function setHtml(id, value){
    const el = document.getElementById(id);
    if(el) el.innerHTML = value;
  }

  function getActiveLead(){
    const modal = document.getElementById('leadDetailModal');
    if(!modal) return null;
    const id = modal.dataset.activeLeadId || '';
    return cache.leads.find(function(lead){
      return String(lead.id) === String(id);
    }) || null;
  }

  async function openModalById(leadId){
    const modal = ensureModal();

    if(!cache.leads.length){
      await loadData();
    }

    let lead = cache.leads.find(function(item){
      return String(item.id) === String(leadId);
    });

    if(!lead){
      await loadData();
      lead = cache.leads.find(function(item){
        return String(item.id) === String(leadId);
      });
    }

    if(!lead){
      alert('Detail lead tidak ditemukan. Coba refresh halaman admin.');
      return;
    }

    modal.dataset.activeLeadId = lead.id;

    const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
    const product = productLabel(lead.productId);
    const message = lead.message || (
      'Halo PD Sentra Atap, saya mau konsultasi penawaran.\n\n' +
      'Nama: ' + (lead.customerName || '-') + '\n' +
      'Produk: ' + product + '\n' +
      'Lokasi: ' + (lead.projectLocation || '-')
    );

    setText('leadDetailTitle', lead.customerName || 'Detail customer');
    setText('leadDetailSubtitle', product + ' · ' + created);

    const badge = document.getElementById('leadDetailStatusBadge');
    if(badge){
      badge.textContent = lead.status || 'Baru';
      badge.className = 'lead-detail-badge';
      if(lead.status === 'Dihubungi') badge.classList.add('is-contacted');
      if(lead.status === 'Deal') badge.classList.add('is-won');
      if(lead.status === 'Batal') badge.classList.add('is-lost');
    }

    const wa = document.getElementById('leadDetailWhatsapp');
    if(wa) wa.href = waLink(lead.customerWhatsapp, message);

    const status = document.getElementById('leadDetailStatus');
    if(status) status.value = lead.status || 'Baru';

    const notes = document.getElementById('leadDetailNotes');
    if(notes) notes.value = lead.notes || '';

    setHtml('leadDetailGrid',
      '<div><span>WhatsApp</span><strong>' + esc(lead.customerWhatsapp || '-') + '</strong></div>' +
      '<div><span>Lokasi Proyek</span><strong>' + esc(lead.projectLocation || '-') + '</strong></div>' +
      '<div><span>Produk</span><strong>' + esc(product) + '</strong></div>' +
      '<div><span>Estimasi Luas</span><strong>' + esc(lead.area ? lead.area + ' m²' : '-') + '</strong></div>' +
      '<div><span>Kebutuhan</span><strong>' + esc(lead.needType || '-') + '</strong></div>' +
      '<div><span>Target Pembelian</span><strong>' + esc(lead.urgency || '-') + '</strong></div>' +
      '<div><span>Lampiran</span><strong>' + esc(lead.attachmentName || '-') + '</strong></div>' +
      '<div><span>Tanggal Masuk</span><strong>' + esc(created) + '</strong></div>'
    );

    setHtml('leadDetailMessage', '<pre>' + esc(message) + '</pre>');

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(){
    const modal = document.getElementById('leadDetailModal');
    if(!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  async function updateLead(statusValue){
    const lead = getActiveLead();
    if(!lead) return;

    const statusEl = document.getElementById('leadDetailStatus');
    const notesEl = document.getElementById('leadDetailNotes');

    const nextStatus = statusValue || (statusEl ? statusEl.value : lead.status);
    const nextNotes = notesEl ? notesEl.value : lead.notes;

    await api('/admin/leads/' + lead.id, {
      method:'PATCH',
      body:JSON.stringify({
        status: nextStatus,
        notes: nextNotes
      })
    });

    await loadData();

    if(typeof forceLoadAdminLeads === 'function'){
      try { await forceLoadAdminLeads(); } catch(e){}
    }
    if(typeof refreshLeadAdminView === 'function'){
      try { await refreshLeadAdminView(); } catch(e){}
    }

    await openModalById(lead.id);
  }

  function bind(){
    document.addEventListener('click', async function(event){
      const detailTarget = event.target.closest('[data-open-lead-detail]');
      if(detailTarget){
        event.preventDefault();
        event.stopPropagation();
        await openModalById(detailTarget.dataset.openLeadDetail);
        return;
      }

      const rowTarget = event.target.closest('tr[data-lead-row]');
      if(rowTarget && !event.target.closest('a,button,select,textarea,input')){
        event.preventDefault();
        await openModalById(rowTarget.dataset.leadRow);
        return;
      }

      if(event.target.id === 'leadDetailBackdrop' || event.target.id === 'leadDetailClose'){
        event.preventDefault();
        closeModal();
        return;
      }

      if(event.target.id === 'leadMarkFollowed'){
        event.preventDefault();
        await updateLead('Dihubungi');
        return;
      }

      if(event.target.id === 'leadMarkNotFollowed'){
        event.preventDefault();
        await updateLead('Baru');
        return;
      }

      if(event.target.id === 'leadDetailSave'){
        event.preventDefault();
        await updateLead();
        return;
      }
    }, true);

    document.addEventListener('keydown', function(event){
      if(event.key === 'Escape') closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    ensureModal();
    bind();
    setTimeout(loadData, 300);
    setTimeout(loadData, 1200);
  });

  window.openLeadDetailModalById = openModalById;
  window.reloadLeadDetailModalData = loadData;
})();


/* LEAD_MODAL_ID_FALLBACK_FIX */
(function(){
  function getLeadRowsFromDom(){
    return Array.from(document.querySelectorAll('[data-lead-row], [data-open-lead-detail]'))
      .map(el => el.dataset.leadRow || el.dataset.openLeadDetail)
      .filter(Boolean);
  }

  async function openFirstAvailableLead(){
    try{
      if(typeof reloadLeadDetailModalData === 'function'){
        const leads = await reloadLeadDetailModalData();
        console.table((leads || []).map(l => ({
          id: l.id,
          name: l.customerName,
          status: l.status
        })));

        if(leads && leads.length && typeof openLeadDetailModalById === 'function'){
          await openLeadDetailModalById(String(leads[0].id));
          return;
        }
      }

      const ids = getLeadRowsFromDom();
      console.log('Lead IDs from DOM:', ids);

      if(ids.length && typeof openLeadDetailModalById === 'function'){
        await openLeadDetailModalById(String(ids[0]));
      }
    }catch(error){
      console.error('openFirstAvailableLead failed:', error);
    }
  }

  const originalOpen = window.openLeadDetailModalById;

  window.openLeadDetailModalByIdSafe = async function(id){
    try{
      if(typeof originalOpen === 'function'){
        await originalOpen(String(id || ''));
      }

      const modal = document.getElementById('leadDetailModal');
      if(modal && modal.classList.contains('open')){
        return;
      }

      console.warn('Requested lead ID not opened, fallback to first available lead. Requested ID:', id);
      await openFirstAvailableLead();
    }catch(error){
      console.error('openLeadDetailModalByIdSafe failed:', error);
      await openFirstAvailableLead();
    }
  };

  document.addEventListener('click', async function(event){
    const detail = event.target.closest('[data-open-lead-detail]');
    if(detail){
      event.preventDefault();
      event.stopPropagation();
      await window.openLeadDetailModalByIdSafe(detail.dataset.openLeadDetail);
      return;
    }

    const row = event.target.closest('[data-lead-row]');
    if(row && !event.target.closest('a,button,input,select,textarea')){
      event.preventDefault();
      event.stopPropagation();
      await window.openLeadDetailModalByIdSafe(row.dataset.leadRow);
    }
  }, true);

  window.openFirstAvailableLead = openFirstAvailableLead;
})();


/* DASHBOARD_LATEST_LEAD_CLICK_FIX */
(function(){
  const API_BASE = '/api';
  const TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';
  const LEGACY_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';

  function esc(value){
    return String(value || '').replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  async function getToken(){
    let token = sessionStorage.getItem(TOKEN_KEY);
    if(token) return token;

    if(sessionStorage.getItem(LEGACY_AUTH_KEY) !== 'yes') return '';

    const res = await fetch(API_BASE + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({username:'admin', password:'SentraAtap2026'})
    });

    if(!res.ok) return '';
    const data = await res.json();
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return data.token;
  }

  function normalizeLead(lead){
    return {
      id: String(lead.id || ''),
      createdAt: lead.createdAt || lead.created_at || '',
      status: lead.status || 'Baru',
      customerName: lead.customerName || lead.customer_name || '',
      projectLocation: lead.projectLocation || lead.project_location || '',
      area: lead.area || ''
    };
  }

  async function rerenderDashboardLeadCards(){
    const wrap = document.getElementById('dashLatestLeads');
    if(!wrap) return;

    const token = await getToken();
    if(!token) return;

    const res = await fetch(API_BASE + '/admin/leads', {
      headers:{Authorization:'Bearer ' + token},
      cache:'no-store'
    });

    if(!res.ok) return;

    const leads = (await res.json()).map(normalizeLead).slice(0, 5);

    if(!leads.length){
      wrap.innerHTML = '<p class="empty-admin-state">Belum ada lead penawaran.</p>';
      return;
    }

    wrap.innerHTML = leads.map(function(lead){
      const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';
      const area = lead.area ? lead.area + ' m²' : 'Luas belum diisi';

      return '<article class="lead-latest-clickable" data-open-lead-detail="' + esc(lead.id) + '">' +
        '<div>' +
          '<strong>' + esc(lead.customerName || '-') + '</strong>' +
          '<span>' + esc(created) + ' · ' + esc(area) + '</span>' +
          '<small>' + esc(lead.projectLocation || '-') + '</small>' +
        '</div>' +
        '<em>' + esc(lead.status || 'Baru') + '</em>' +
      '</article>';
    }).join('');

    console.log('Dashboard latest lead cards clickable:', leads.map(l => l.id));
  }

  document.addEventListener('click', async function(event){
    const card = event.target.closest('#dashLatestLeads [data-open-lead-detail]');
    if(!card) return;

    event.preventDefault();
    event.stopPropagation();

    const id = card.dataset.openLeadDetail;
    console.log('Dashboard lead card clicked:', id);

    if(typeof openLeadDetailModalByIdSafe === 'function'){
      await openLeadDetailModalByIdSafe(id);
    } else if(typeof openLeadDetailModalById === 'function'){
      await openLeadDetailModalById(id);
    } else {
      console.warn('Lead modal open function not found');
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(rerenderDashboardLeadCards, 600);
    setTimeout(rerenderDashboardLeadCards, 1600);
    setTimeout(rerenderDashboardLeadCards, 3000);
  });

  window.rerenderDashboardLeadCards = rerenderDashboardLeadCards;
})();


/* FINAL_STANDALONE_LEAD_MODAL_FIX */
(function(){
  const API_BASE = '/api';
  const TOKEN_KEY = 'pd_sentra_atap_admin_token_v1';
  const LEGACY_AUTH_KEY = 'pd_sentra_atap_admin_auth_v1';

  function htmlEscape(value){
    return String(value || '').replace(/[&<>"']/g, function(c){
      return {
        '&':'&amp;',
        '<':'&lt;',
        '>':'&gt;',
        '"':'&quot;',
        "'":'&#39;'
      }[c];
    });
  }

  function phoneClean(raw){
    let clean = String(raw || '').replace(/[^0-9]/g, '');
    if(clean.startsWith('0')) clean = '62' + clean.slice(1);
    return clean;
  }

  function getLeadIdFromElement(el){
    if(!el) return '';
    return el.getAttribute('data-open-lead-detail')
      || el.getAttribute('data-lead-row')
      || el.dataset.openLeadDetail
      || el.dataset.leadRow
      || '';
  }

  async function getAdminTokenFinal(){
    let token = sessionStorage.getItem(TOKEN_KEY);
    if(token) return token;

    if(sessionStorage.getItem(LEGACY_AUTH_KEY) !== 'yes'){
      return '';
    }

    const res = await fetch(API_BASE + '/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        username:'admin',
        password:'SentraAtap2026'
      })
    });

    if(!res.ok) throw new Error('Login API gagal');

    const data = await res.json();
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return data.token;
  }

  async function apiFinal(path, options){
    options = options || {};
    const token = await getAdminTokenFinal();

    const headers = Object.assign({}, options.headers || {});
    if(options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if(token) headers.Authorization = 'Bearer ' + token;

    const res = await fetch(API_BASE + path, Object.assign({}, options, {
      headers: headers,
      cache: 'no-store'
    }));

    if(!res.ok){
      const body = await res.text().catch(function(){ return ''; });
      throw new Error('API error ' + res.status + ': ' + body);
    }

    return await res.json();
  }

  function normalizeLeadFinal(lead){
    return {
      id: String(lead.id || ''),
      createdAt: lead.createdAt || lead.created_at || '',
      status: lead.status || 'Baru',
      customerName: lead.customerName || lead.customer_name || '',
      customerWhatsapp: lead.customerWhatsapp || lead.customer_whatsapp || '',
      projectLocation: lead.projectLocation || lead.project_location || '',
      productId: lead.productId != null ? String(lead.productId) : (lead.product_id != null ? String(lead.product_id) : ''),
      area: lead.area || '',
      needType: lead.needType || lead.need_type || '',
      urgency: lead.urgency || '',
      attachmentName: lead.attachmentName || lead.attachment_name || '',
      notes: lead.notes || '',
      message: lead.message || ''
    };
  }

  function normalizeProductFinal(product){
    return {
      id: String(product.id || ''),
      brand: product.brand || '',
      name: product.name || '',
      category: product.category || ''
    };
  }

  async function loadLeadAndProductsFinal(){
    const result = await Promise.all([
      apiFinal('/admin/leads'),
      apiFinal('/admin/products')
    ]);

    return {
      leads: Array.isArray(result[0]) ? result[0].map(normalizeLeadFinal) : [],
      products: Array.isArray(result[1]) ? result[1].map(normalizeProductFinal) : []
    };
  }

  function productNameFinal(productId, products){
    const found = products.find(function(p){
      return String(p.id) === String(productId);
    });

    if(!found) return 'Konsultasi umum';
    return (found.brand || '-') + ' - ' + (found.name || '-');
  }

  function ensureFinalModal(){
    let modal = document.getElementById('finalLeadDetailModal');
    if(modal) return modal;

    modal = document.createElement('div');
    modal.id = 'finalLeadDetailModal';
    modal.className = 'final-lead-modal';
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML =
      '<div class="final-lead-backdrop" data-final-lead-close="yes"></div>' +
      '<div class="final-lead-card" role="dialog" aria-modal="true">' +
        '<button class="final-lead-close" type="button" data-final-lead-close="yes">×</button>' +
        '<div class="final-lead-head">' +
          '<p class="eyebrow">Detail Lead Penawaran</p>' +
          '<h2 id="finalLeadTitle">Detail Lead</h2>' +
          '<p id="finalLeadSubtitle">Informasi kebutuhan customer.</p>' +
        '</div>' +
        '<div class="final-lead-top-actions">' +
          '<span id="finalLeadStatusBadge" class="final-lead-status">Baru</span>' +
          '<a id="finalLeadWhatsapp" class="btn btn-primary" href="#" target="_blank" rel="noopener">Chat WhatsApp</a>' +
        '</div>' +
        '<div id="finalLeadGrid" class="final-lead-grid"></div>' +
        '<div class="final-lead-message">' +
          '<h3>Pesan Customer</h3>' +
          '<pre id="finalLeadMessage"></pre>' +
        '</div>' +
        '<div class="final-lead-followup">' +
          '<label>Status Follow-up' +
            '<select id="finalLeadStatus">' +
              '<option value="Baru">Baru / Belum Follow Up</option>' +
              '<option value="Dihubungi">Dihubungi / Sudah Follow Up</option>' +
              '<option value="Deal">Deal</option>' +
              '<option value="Batal">Batal</option>' +
            '</select>' +
          '</label>' +
          '<label>Catatan Follow-up Admin' +
            '<textarea id="finalLeadNotes" rows="4" placeholder="Contoh: sudah dihubungi, customer minta estimasi ongkir."></textarea>' +
          '</label>' +
          '<div class="final-lead-actions">' +
            '<button class="btn btn-soft" id="finalLeadSetNew" type="button">Belum Follow Up</button>' +
            '<button class="btn btn-dark" id="finalLeadSetFollowed" type="button">Sudah Follow Up</button>' +
            '<button class="btn btn-primary" id="finalLeadSave" type="button">Simpan</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);
    return modal;
  }

  function openFinalModal(){
    const modal = ensureFinalModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeFinalModal(){
    const modal = document.getElementById('finalLeadDetailModal');
    if(!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function setFinalLeadStatusClass(status){
    const badge = document.getElementById('finalLeadStatusBadge');
    if(!badge) return;

    badge.className = 'final-lead-status';
    if(status === 'Dihubungi') badge.classList.add('is-contacted');
    if(status === 'Deal') badge.classList.add('is-won');
    if(status === 'Batal') badge.classList.add('is-lost');
    badge.textContent = status || 'Baru';
  }

  async function openFinalLeadDetail(id){
    console.log('Final modal open requested:', id);

    const data = await loadLeadAndProductsFinal();
    let lead = data.leads.find(function(item){
      return String(item.id) === String(id);
    });

    if(!lead && data.leads.length){
      console.warn('Lead ID not found, opening first lead instead. Requested:', id);
      lead = data.leads[0];
    }

    if(!lead){
      alert('Lead belum tersedia.');
      return;
    }

    const product = productNameFinal(lead.productId, data.products);
    const created = lead.createdAt ? new Date(lead.createdAt).toLocaleString('id-ID') : '-';

    const message = lead.message || (
      'Halo PD Sentra Atap, saya mau konsultasi penawaran.\n\n' +
      'Nama: ' + (lead.customerName || '-') + '\n' +
      'Produk: ' + product + '\n' +
      'Lokasi: ' + (lead.projectLocation || '-') + '\n'
    );

    const modal = ensureFinalModal();
    modal.dataset.leadId = lead.id;

    document.getElementById('finalLeadTitle').textContent = lead.customerName || 'Detail Lead';
    document.getElementById('finalLeadSubtitle').textContent = product + ' · ' + created;
    document.getElementById('finalLeadStatus').value = lead.status || 'Baru';
    document.getElementById('finalLeadNotes').value = lead.notes || '';
    document.getElementById('finalLeadMessage').textContent = message;

    setFinalLeadStatusClass(lead.status || 'Baru');

    const cleanPhone = phoneClean(lead.customerWhatsapp);
    document.getElementById('finalLeadWhatsapp').href = cleanPhone
      ? 'https://wa.me/' + cleanPhone + '?text=' + encodeURIComponent(message)
      : '#';

    document.getElementById('finalLeadGrid').innerHTML =
      '<div><span>WhatsApp</span><strong>' + htmlEscape(lead.customerWhatsapp || '-') + '</strong></div>' +
      '<div><span>Lokasi Proyek</span><strong>' + htmlEscape(lead.projectLocation || '-') + '</strong></div>' +
      '<div><span>Produk</span><strong>' + htmlEscape(product) + '</strong></div>' +
      '<div><span>Estimasi Luas</span><strong>' + htmlEscape(lead.area ? lead.area + ' m²' : '-') + '</strong></div>' +
      '<div><span>Kebutuhan</span><strong>' + htmlEscape(lead.needType || '-') + '</strong></div>' +
      '<div><span>Target Pembelian</span><strong>' + htmlEscape(lead.urgency || '-') + '</strong></div>' +
      '<div><span>Lampiran</span><strong>' + htmlEscape(lead.attachmentName || '-') + '</strong></div>' +
      '<div><span>Tanggal Masuk</span><strong>' + htmlEscape(created) + '</strong></div>';

    openFinalModal();
  }

  async function updateFinalLead(statusOverride){
    const modal = ensureFinalModal();
    const id = modal.dataset.leadId;
    if(!id) return;

    const status = statusOverride || document.getElementById('finalLeadStatus').value || 'Baru';
    const notes = document.getElementById('finalLeadNotes').value || '';

    await apiFinal('/admin/leads/' + id, {
      method:'PATCH',
      body:JSON.stringify({
        status: status,
        notes: notes
      })
    });

    setFinalLeadStatusClass(status);

    if(typeof forceLoadAdminLeads === 'function'){
      try { await forceLoadAdminLeads(); } catch(e){}
    }
    if(typeof rerenderDashboardLeadCards === 'function'){
      try { await rerenderDashboardLeadCards(); } catch(e){}
    }

    await openFinalLeadDetail(id);
  }

  function bindFinalModal(){
    if(window.__finalLeadModalBound) return;
    window.__finalLeadModalBound = true;

    document.addEventListener('click', async function(event){
      const target = event.target.closest('[data-open-lead-detail], [data-lead-row]');
      if(target && !event.target.closest('a[href], button:not([data-open-lead-detail]), input, select, textarea')){
        event.preventDefault();
        event.stopImmediatePropagation();

        const id = getLeadIdFromElement(target);
        await openFinalLeadDetail(id);
        return;
      }

      if(event.target.closest('[data-final-lead-close]')){
        event.preventDefault();
        closeFinalModal();
        return;
      }

      if(event.target.id === 'finalLeadSetNew'){
        event.preventDefault();
        await updateFinalLead('Baru');
        return;
      }

      if(event.target.id === 'finalLeadSetFollowed'){
        event.preventDefault();
        await updateFinalLead('Dihubungi');
        return;
      }

      if(event.target.id === 'finalLeadSave'){
        event.preventDefault();
        await updateFinalLead();
        return;
      }
    }, true);

    document.addEventListener('keydown', function(event){
      if(event.key === 'Escape') closeFinalModal();
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    ensureFinalModal();
    bindFinalModal();
  });

  window.openFinalLeadDetail = openFinalLeadDetail;
})();
