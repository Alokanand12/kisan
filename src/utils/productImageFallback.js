const categoryColors = {
  Vegetables: '#DCEBDA', Fruits: '#F8E7C9', Grains: '#EAD8B1', Pulses: '#E8D3C2',
  Spices: '#F1D5C6', Dairy: '#DDEAF1', 'Dairy Products': '#DDEAF1', Flowers: '#ECDCEB', Herbs: '#D9EBD8',
};

export function getProductImageFallback(category = 'Vegetables', name = 'Farm Produce') {
  const safeName = String(name).replace(/[<>&"']/g, '').slice(0, 28);
  const background = categoryColors[category] || '#DCEBDA';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="${background}"/><circle cx="320" cy="155" r="82" fill="#6D9F45"/><path d="M320 178c-52-54-52-118 0-118 52 0 52 64 0 118Z" fill="#2F6B3B"/><path d="M320 178c-7-72 48-112 92-70 44 42-22 93-92 70Z" fill="#4F8A4C"/><text x="320" y="300" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#173B26">${safeName}</text><text x="320" y="344" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#476151">${String(category)}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function applyProductImageFallback(event, category, name) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === 'true') return;
  image.dataset.fallbackApplied = 'true';
  image.src = getProductImageFallback(category, name);
}
