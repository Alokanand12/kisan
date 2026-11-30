export const validateProducts = (products) => {
  const errors = [];
  const ids = new Set();
  const categoryCounts = {};
  const requiredCategories = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy Products'];
  const minPerCategory = { 'Vegetables': 60, 'Fruits': 60, 'Grains': 60, 'Pulses': 60, 'Spices': 60, 'Dairy Products': 20 };

  products.forEach((product, index) => {
    // Check ID
    if (!product.id) {
      errors.push(`Product at index ${index} missing ID`);
    } else if (ids.has(product.id)) {
      errors.push(`Duplicate ID found: ${product.id}`);
    }
    ids.add(product.id);

    // Check required fields
    ['name', 'category', 'farmerName', 'location', 'image'].forEach(field => {
      if (!product[field]) {
        errors.push(`Product ${product.id || index} missing field: ${field}`);
      }
    });

    // Count categories
    if (product.category) {
      categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
    }
  });

  // Check category counts
  requiredCategories.forEach(cat => {
    const count = categoryCounts[cat] || 0;
    const minRequired = minPerCategory[cat];
    if (count < minRequired) {
      errors.push(`Category ${cat} has only ${count} products (minimum ${minRequired} required)`);
    }
  });

  // Check total products
  if (products.length < 300) {
    errors.push(`Total products: ${products.length} (minimum 300 required)`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    categoryCounts
  };
};
