/**
 * Utility for filtering products by multiple criteria
 */

export function filterProducts(products, filters, userLocation = null) {
  const {
    priceMin = 0,
    priceMax = Infinity,
    availability = '',
    minRating = 0,
    organic = false,
    seasonal = false
  } = filters;

  const selectedCategory = filters.category || filters.selectedCategory || 'All';
  const selectedFarmer = filters.farmer || filters.selectedFarmer || 'All';
  const locationFilter = filters.location || '';

  return products.filter((product) => {
    // Category filter
    const matchesCategoryFilter = selectedCategory === 'All' || !selectedCategory || product.category === selectedCategory;

    // Farmer filter
    const matchesFarmerFilter = selectedFarmer === 'All' || !selectedFarmer || product.farmerName === selectedFarmer;

    // Location filter
    const matchesLocationFilter =
      matchesLocationQuery(product, locationFilter) &&
      matchesUserLocation(product, userLocation);

    // Price filter
    const price = product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0;
    const matchesPrice = price >= priceMin && price <= priceMax;

    // Availability filter
    const matchesAvailability = matchesAvailabilityFilter(product, availability);

    // Rating filter
    const matchesRating = (product.rating || 0) >= minRating;

    // Organic filter
    const matchesOrganic = !organic || product.organic === true;

    // Seasonal filter
    const matchesSeasonal = !seasonal || product.seasonal === true ||
        (product.availability && product.availability.toLowerCase().includes('seasonal'));

    return (
      matchesCategoryFilter &&
      matchesFarmerFilter &&
      matchesLocationFilter &&
      matchesPrice &&
      matchesAvailability &&
      matchesRating &&
      matchesOrganic &&
      matchesSeasonal
    );
  });
}

function matchesLocationQuery(product, query, userLocation = null) {
  if (!query && !userLocation) return true;
  if (query && query.trim() === '') return true;

  const q = query ? query.toLowerCase().trim() : '';

  if (userLocation) {
    if (userLocation.city && product.farmerVillage && product.farmerVillage.toLowerCase().includes(userLocation.city.toLowerCase())) {
      return true;
    }
    if (userLocation.district && product.farmerVillage && product.farmerVillage.toLowerCase().includes(userLocation.district.toLowerCase())) {
      return true;
    }
    if (userLocation.state && product.location && product.location.toLowerCase().includes(userLocation.state.toLowerCase())) {
      return true;
    }
  }

  return (
    (product.location && product.location.toLowerCase().includes(q)) ||
    (product.farmerVillage && product.farmerVillage.toLowerCase().includes(q))
  );
}

function matchesUserLocation(product, userLocation) {
  if (!userLocation) return true;
  const city = userLocation.city?.toLowerCase();
  const district = userLocation.district?.toLowerCase();
  const state = userLocation.state?.toLowerCase();
  const matchesCity = city && product.farmerVillage?.toLowerCase().includes(city);
  const matchesDistrict = district && product.farmerVillage?.toLowerCase().includes(district);
  const matchesState = state && product.location?.toLowerCase().includes(state);
  return Boolean(matchesCity || matchesDistrict || matchesState);
}

function matchesAvailabilityFilter(product, filter) {
  if (!filter) return true;

  const avail = product.availability?.toLowerCase() || '';

  if (filter === 'inStock' || filter === 'in_stock') {
    return avail.includes('in stock');
  }
  if (filter === 'outOfStock' || filter === 'out_of_stock') {
    return avail.includes('out of stock');
  }
  if (filter === 'lowStock' || filter === 'low_stock') {
    return avail.includes('limited') || avail.includes('seasonal') || avail.includes('pre-order');
  }

  return true;
}

export function getAvailableCategories(products) {
  const categories = new Set(['All']);
  products.forEach(p => {
    if (p.category) categories.add(p.category);
  });
  return Array.from(categories);
}

export function getAvailableFarmers(products) {
  const farmers = new Set(['All']);
  products.forEach(p => {
    if (p.farmerName) farmers.add(p.farmerName);
  });
  return Array.from(farmers);
}

export function getAvailableLocations(products) {
  const locations = new Set();
  products.forEach(p => {
    if (p.location) locations.add(p.location);
  });
  return Array.from(locations).sort();
}

export function getActiveFiltersCount(filters) {
  let count = 0;

  if (filters.searchQuery && filters.searchQuery.trim() !== '') count++;
  if (filters.category && filters.category !== '' && filters.category !== 'All') count++;
  if (filters.farmer && filters.farmer !== '' && filters.farmer !== 'All') count++;
  if (filters.location && filters.location.trim() !== '') count++;
  if (filters.priceMin > 0) count++;
  if (filters.priceMax < Infinity) count++;
  if (filters.availability && filters.availability !== '') count++;
  if (filters.minRating > 0) count++;
  if (filters.organic) count++;
  if (filters.seasonal) count++;

  return count;
}