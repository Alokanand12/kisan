/**
 * Utility for sorting products
 */

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'newest', label: 'Newest First' },
  { value: 'farmer-location', label: 'Nearest Farmer' }
];

export function sortProducts(products, sortBy, userLocation = null) {
  if (!products || products.length === 0) return [];

  const sorted = [...products];

  switch (sortBy) {
    case 'price-low':
      return sorted.sort(
        (a, b) =>
          (a.pricePerUnit ?? a.pricePerKg ?? a.price ?? 0) -
          (b.pricePerUnit ?? b.pricePerKg ?? b.price ?? 0)
      );

    case 'price-high':
      return sorted.sort(
        (a, b) =>
          (b.pricePerUnit ?? b.pricePerKg ?? b.price ?? 0) -
          (a.pricePerUnit ?? a.pricePerKg ?? a.price ?? 0)
      );

    case 'rating':
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    case 'newest':
      // Sort by harvest date (newest first), then by ID
      return sorted.sort((a, b) => {
        const dateA = a.harvestDate ? new Date(a.harvestDate).getTime() : 0;
        const dateB = b.harvestDate ? new Date(b.harvestDate).getTime() : 0;
        if (dateB !== dateA) return dateB - dateA;
        return (b.id || '').localeCompare(a.id || '');
      });

    case 'popular':
      // Sort by review count as proxy for popularity
      return sorted.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));

    case 'farmer-location':
      if (userLocation) {
        return sortByFarmerLocation(sorted, userLocation);
      }
      return sorted;

    case 'relevance':
    default:
      return sorted;
  }
}

function sortByFarmerLocation(products, userLocation) {
  if (!userLocation || !userLocation.state) return products;

  const userState = userLocation.state.toLowerCase();

  return products.sort((a, b) => {
    const locationA = a.location?.toLowerCase() || '';
    const locationB = b.location?.toLowerCase() || '';

    const matchesA = locationA.includes(userState) ? 1 : 0;
    const matchesB = locationB.includes(userState) ? 1 : 0;

    if (matchesA !== matchesB) {
      return matchesB - matchesA;
    }

    // If both or neither match, sort by rating
    return (b.rating || 0) - (a.rating || 0);
  });
}

export function getPaginatedProducts(products, page, itemsPerPage = 12) {
  const startIndex = (page - 1) * itemsPerPage;
  return {
    items: products.slice(startIndex, startIndex + itemsPerPage),
    totalPages: Math.ceil(products.length / itemsPerPage),
    totalItems: products.length,
    currentPage: page
  };
}

export function getUniqueValues(products, field) {
  const values = new Set();
  products.forEach(p => {
    if (p[field]) {
      values.add(p[field]);
    }
  });
  return Array.from(values).sort();
}