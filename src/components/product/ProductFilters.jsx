import { motion } from 'framer-motion';
import { Search, Sun, Leaf, ArrowUpDown, DollarSign, Star, MapPin, Filter } from 'lucide-react';
import './ProductFilters.css';

const ProductFilters = ({
  products,
  onFilterChange,
  selectedCategory,
  selectedFarmer,
  onCategoryChange,
  onFarmerChange,
  locationFilter,
  onLocationChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  sortBy,
  onSortChange
}) => {
  const categories = [...new Set(products.map(p => p.category))];
  const farmers = [...new Set(products.map(p => p.farmerName))];

  return (
    <motion.div
      className="product-filters"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="filters-row">
        <div className="filter-group">
          <label htmlFor="filter-search" className="filter-label">
            <Search size={16} /> Search
          </label>
          <input
            type="text"
            id="filter-search"
            placeholder="Search products..."
            onChange={(e) => onFilterChange(e.target.value)}
            defaultValue=""
          />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-category" className="filter-label">
            <Sun size={16} /> Category
          </label>
          <select
            id="filter-category"
            onChange={(e) => onCategoryChange(e.target.value)}
            defaultValue={selectedCategory}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option
                key={category}
                value={category}
                selected={selectedCategory === category}
              >
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-farmer" className="filter-label">
            <Leaf size={16} /> Farmer
          </label>
          <select
            id="filter-farmer"
            onChange={(e) => onFarmerChange(e.target.value)}
            defaultValue={selectedFarmer}
          >
            <option value="All">All Farmers</option>
            {farmers.map((farmer) => (
              <option
                key={farmer}
                value={farmer}
                selected={selectedFarmer === farmer}
              >
                {farmer}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-location" className="filter-label">
            <MapPin size={16} /> Location
          </label>
          <input
            type="text"
            id="filter-location"
            placeholder="Filter by location..."
            onChange={(e) => onLocationChange(e.target.value)}
            value={locationFilter}
          />
        </div>
      </div>

      <div className="filters-row filters-row-secondary">
        <div className="filter-group price-filter-group">
          <label htmlFor="filter-min-price" className="filter-label">
            <DollarSign size={16} /> Min Price
          </label>
          <input
            type="number"
            id="filter-min-price"
            placeholder="₹0"
            min="0"
            step="1"
            onChange={(e) => onMinPriceChange(Number(e.target.value) || 0)}
            value={minPrice}
          />
        </div>

        <div className="filter-group price-filter-group">
          <label htmlFor="filter-max-price" className="filter-label">
            <DollarSign size={16} /> Max Price
          </label>
          <input
            type="number"
            id="filter-max-price"
            placeholder="No limit"
            min="0"
            step="1"
            onChange={(e) => onMaxPriceChange(Number(e.target.value) || Infinity)}
            value={maxPrice === Infinity ? '' : maxPrice}
          />
        </div>

        <div className="filter-group sort-group">
          <label htmlFor="filter-sort" className="filter-label">
            <ArrowUpDown size={16} /> Sort By
          </label>
          <select
            id="filter-sort"
            onChange={(e) => onSortChange(e.target.value)}
            value={sortBy}
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popular">Most Popular</option>
            <option value="relevance">Relevance</option>
          </select>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductFilters;