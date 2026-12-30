const categoryColors = {
  Vegetables: '#DCEBDA', Fruits: '#F8E7C9', Grains: '#EAD8B1', Pulses: '#E8D3C2',
  Spices: '#F1D5C6', Dairy: '#DDEAF1', 'Dairy Products': '#DDEAF1', Flowers: '#ECDCEB', Herbs: '#D9EBD8',
};

const BAD_SALAD_BOWL_IMAGE_ID = '1540420773420-3366772f4999';

function cropKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function getCropShape(name) {
  const key = cropKey(name);
  if (key.includes('tomato')) {
    return '<circle cx="320" cy="215" r="92" fill="#D94A40"/><path d="M286 142l34-42 34 42-34-17Z" fill="#3F7D46"/>';
  }
  if (key.includes('onion')) {
    return '<ellipse cx="320" cy="225" rx="78" ry="96" fill="#B8865A"/><path d="M320 132l-18-52 18 40 18-40Z" fill="#6A8A42"/>';
  }
  if (key.includes('cauliflower')) {
    return '<g fill="#F4F1DD"><circle cx="270" cy="205" r="55"/><circle cx="335" cy="190" r="62"/><circle cx="385" cy="230" r="52"/><circle cx="315" cy="255" r="68"/></g><path d="M285 300h92l-18 72h-56Z" fill="#79A34B"/>';
  }
  if (key.includes('potato')) {
    return '<ellipse cx="320" cy="225" rx="105" ry="78" fill="#B58A55"/><circle cx="285" cy="205" r="7" fill="#7B5938"/><circle cx="350" cy="245" r="6" fill="#7B5938"/>';
  }
  if (key.includes('carrot')) {
    return '<path d="M320 125l92 205-92 42-92-42Z" fill="#EF7D32"/><path d="M320 128l-55-72 75 54 30-82 18 91 72-48-56 72Z" fill="#4F8A4C"/>';
  }
  if (key.includes('cabbage')) {
    return '<circle cx="320" cy="220" r="108" fill="#69A84F"/><circle cx="320" cy="220" r="72" fill="#86BC63"/><path d="M320 112c-22 48-22 96 0 216M320 112c22 48 22 96 0 216" fill="none" stroke="#4F8A4C" stroke-width="8"/>';
  }
  if (key.includes('corn') || key.includes('makka')) {
    return '<ellipse cx="320" cy="220" rx="58" ry="112" fill="#F2C94C"/><g fill="#F8DC72"><circle cx="290" cy="150" r="12"/><circle cx="335" cy="150" r="12"/><circle cx="290" cy="190" r="12"/><circle cx="335" cy="190" r="12"/><circle cx="290" cy="230" r="12"/><circle cx="335" cy="230" r="12"/><circle cx="290" cy="270" r="12"/><circle cx="335" cy="270" r="12"/></g>';
  }
  if (key.includes('capsicum') || key.includes('bell pepper')) {
    return '<path d="M320 125c-65 0-98 58-72 128 18 48 55 73 72 73 17 0 54-25 72-73 26-70-7-128-72-128Z" fill="#D94A40"/><path d="M320 130l-22-52 22 36 22-36Z" fill="#3F7D46"/>';
  }
  if (key.includes('brinjal') || key.includes('eggplant')) {
    return '<ellipse cx="320" cy="225" rx="82" ry="112" fill="#6D3F78"/><path d="M320 114l-25-62 25 44 25-44Z" fill="#3F7D46"/>';
  }
  if (key.includes('cucumber') || key.includes('kheera')) {
    return '<ellipse cx="320" cy="225" rx="60" ry="125" fill="#66A74C"/><circle cx="285" cy="170" r="5" fill="#CDE5B6"/><circle cx="350" cy="225" r="5" fill="#CDE5B6"/>';
  }
  if (key.includes('mango')) {
    return '<ellipse cx="320" cy="225" rx="78" ry="105" fill="#F2A93B"/><path d="M320 120l-20-55 20 38 20-38Z" fill="#3F7D46"/>';
  }
  if (key.includes('banana')) {
    return '<path d="M190 170c85 80 170 85 260 15-70 145-205 160-260-15Z" fill="#F2C94C"/>';
  }
  if (key.includes('apple')) {
    return '<circle cx="320" cy="225" r="95" fill="#D94A40"/><path d="M320 130l-20-60 20 42 20-42Z" fill="#3F7D46"/>';
  }
  if (key.includes('orange') || key.includes('mosambi')) {
    return '<circle cx="320" cy="225" r="95" fill="#F08A32"/><path d="M320 130l-18-55 18 38 18-38Z" fill="#3F7D46"/>';
  }
  if (key.includes('wheat') || key.includes('rice') || key.includes('millet') || key.includes('sorghum') || key.includes('jowar')) {
    return '<g stroke="#C99A32" stroke-width="10"><path d="M260 330l60-205M320 330l0-220M380 330l-60-205"/></g><g fill="#E5B84A"><ellipse cx="285" cy="180" rx="18" ry="45"/><ellipse cx="320" cy="145" rx="18" ry="45"/><ellipse cx="355" cy="180" rx="18" ry="45"/></g>';
  }
  if (key.includes('dal') || key.includes('pulse') || key.includes('moong') || key.includes('chana') || key.includes('rajma')) {
    return '<g fill="#C9893B"><circle cx="270" cy="220" r="38"/><circle cx="335" cy="180" r="38"/><circle cx="375" cy="245" r="38"/><circle cx="305" cy="285" r="38"/></g>';
  }
  if (key.includes('milk') || key.includes('dairy') || key.includes('curd') || key.includes('paneer')) {
    return '<path d="M260 135h120l18 78v120H242V213Z" fill="#E9F4F7"/><path d="M275 135l20-55h70l20 55Z" fill="#C8DEE4"/>';
  }
  return '<circle cx="320" cy="215" r="82" fill="#6D9F45"/><path d="M320 178c-52-54-52-118 0-118 52 0 52 64 0 118Z" fill="#2F6B3B"/><path d="M320 178c-7-72 48-112 92-70 44 42-22 93-92 70Z" fill="#4F8A4C"/>';
}

export function getProductImageFallback(category = 'Vegetables', name = 'Farm Produce') {
  const safeName = String(name).replace(/[<>&"']/g, '').slice(0, 28);
  const background = categoryColors[category] || '#DCEBDA';
  const shape = getCropShape(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="${background}"/>${shape}<text x="320" y="385" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#173B26">${safeName}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getProductImageSource(category, name, image) {
  const source = String(image || '').trim();
  if (!source || source.includes(BAD_SALAD_BOWL_IMAGE_ID)) {
    return getProductImageFallback(category, name);
  }
  return source;
}

export function applyProductImageFallback(event, category, name) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === 'true') return;
  image.dataset.fallbackApplied = 'true';
  image.src = getProductImageFallback(category, name);
}
