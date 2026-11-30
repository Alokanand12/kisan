/**
 * Utility for searching products by multiple criteria
 */

export function searchProducts(products, searchQuery) {
  if (!searchQuery || searchQuery.trim() === '') {
    return products;
  }

  const query = searchQuery.toLowerCase().trim();

  return products.filter((product) => {
    // Search by product name
    if (product.name && product.name.toLowerCase().includes(query)) {
      return true;
    }

    // Search by variety
    if (product.variety && product.variety.toLowerCase().includes(query)) {
      return true;
    }

    // Search by farmer name
    if (product.farmerName && product.farmerName.toLowerCase().includes(query)) {
      return true;
    }

    // Search by location
    if (product.location && product.location.toLowerCase().includes(query)) {
      return true;
    }

    // Search by village/district
    if (product.farmerVillage && product.farmerVillage.toLowerCase().includes(query)) {
      return true;
    }

    // Search by category
    if (product.category && product.category.toLowerCase().includes(query)) {
      return true;
    }

    // Search by description
    if (product.description && product.description.toLowerCase().includes(query)) {
      return true;
    }

    // Search by tags
    if (product.tags && Array.isArray(product.tags)) {
      if (product.tags.some(tag => tag && tag.toLowerCase().includes(query))) {
        return true;
      }
    }

    return false;
  });
}

export function getSearchSuggestions(products, query) {
  if (!query || query.trim() === '') {
    return [];
  }

  const suggestions = new Set();
  const queryLower = query.toLowerCase().trim();

  products.forEach((product) => {
    if (product.name && product.name.toLowerCase().includes(queryLower)) {
      suggestions.add(product.name);
    }
    if (product.variety && product.variety.toLowerCase().includes(queryLower)) {
      suggestions.add(`${product.name} (${product.variety})`);
    }
    if (product.farmerName && product.farmerName.toLowerCase().includes(queryLower)) {
      suggestions.add(`Farmer: ${product.farmerName}`);
    }
    if (product.category && product.category.toLowerCase().includes(queryLower)) {
      suggestions.add(`Category: ${product.category}`);
    }
  });

  return Array.from(suggestions).slice(0, 10);
}

export function getPopularSearches() {
  return [
    'Tomato',
    'Potato',
    'Onion',
    'Mango',
    'Wheat',
    'Rice',
    'Dal',
    'Milk',
    'Apple'
  ];
}

export function getRecentSearches() {
  try {
    const recent = localStorage.getItem('kisansetu_recent_searches');
    return recent ? JSON.parse(recent) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(query) {
  if (!query || query.trim() === '') return;

  try {
    const recent = getRecentSearches();
    const filtered = recent.filter(s => s !== query);
    const updated = [query, ...filtered.slice(0, 9)];
    localStorage.setItem('kisansetu_recent_searches', JSON.stringify(updated));
  } catch {
    // Handle localStorage errors silently
  }
}