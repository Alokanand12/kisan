import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Star,
  Tag,
  Truck,
  DollarSign,
  Image,
  Flag,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useProducts } from '../../../context/ProductContext';
import { useLanguage } from '../../../context/LanguageContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateNumber, validatePrice } from '../../../utils/validation';
import { ErrorMessage } from '../../common/ErrorMessage';
import './AdminProducts.css';

function AdminProducts() {
  const { user } = useAuth();
  const { products: allProductsContext } = useProducts();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    status: '',
    category: '',
    farmer: '',
    priceRange: { min: '', max: '' },
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', price: '', originalPrice: '', stock: '', unit: '', category: '', description: '' });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(editForm.name)) {
      newErrors.name = 'Product name is required';
    }

    const priceValidation = validatePrice(editForm.price);
    if (!priceValidation && editForm.price !== '') {
      newErrors.price = 'Price must be a positive number';
    }

    const originalPriceValidation = validateNumber(editForm.originalPrice, { min: 0, allowEmpty: true });
    if (!originalPriceValidation.valid && editForm.originalPrice !== '') {
      newErrors.originalPrice = originalPriceValidation.error;
    }

    const stockValidation = validateNumber(editForm.stock, { min: 0, allowEmpty: true });
    if (!stockValidation.valid && editForm.stock !== '') {
      newErrors.stock = stockValidation.error;
    }

    if (!validateRequired(editForm.unit)) {
      newErrors.unit = 'Unit is required';
    }

    if (!validateRequired(editForm.category)) {
      newErrors.category = 'Category is required';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setEditForm({ name: '', price: '', originalPrice: '', stock: '', unit: '', category: '', description: '' });
    setFormErrors({});
  };

  // Combine context products with mock data for demo
  const allProducts = useMemo(() => {
    const mockProducts = [
      {
        id: 1,
        name: 'Organic Tomatoes (1kg)',
        farmer: 'Green Fields Farm',
        farmerId: 1,
        category: 'Vegetables',
        subCategory: 'Organic Vegetables',
        price: 80,
        originalPrice: 100,
        unit: 'kg',
        stock: 500,
        minOrder: 1,
        status: 'active',
        moderationStatus: 'approved',
        rating: 4.8,
        reviews: 189,
        totalOrders: 234,
        revenue: 18720,
        images: ['tomato1.jpg'],
        description: 'Fresh organic tomatoes grown without pesticides',
        tags: ['organic', 'fresh', 'local'],
        featured: true,
        createdAt: '2024-01-15',
        updatedAt: '2024-12-20',
      },
      {
        id: 2,
        name: 'Fresh Wheat Flour (5kg)',
        farmer: 'Sunrise Organics',
        farmerId: 2,
        category: 'Grains',
        subCategory: 'Flour',
        price: 180,
        originalPrice: 220,
        unit: 'pack',
        stock: 200,
        minOrder: 1,
        status: 'active',
        moderationStatus: 'approved',
        rating: 4.7,
        reviews: 134,
        totalOrders: 189,
        revenue: 34020,
        images: ['wheat1.jpg'],
        description: 'Stone-ground whole wheat flour',
        tags: ['organic', 'whole-grain', 'stone-ground'],
        featured: true,
        createdAt: '2024-02-20',
        updatedAt: '2024-12-18',
      },
      {
        id: 3,
        name: 'Alphonso Mangoes (1kg)',
        farmer: 'Tropical Orchards',
        farmerId: 3,
        category: 'Fruits',
        subCategory: 'Mangoes',
        price: 320,
        originalPrice: 400,
        unit: 'kg',
        stock: 100,
        minOrder: 2,
        status: 'active',
        moderationStatus: 'approved',
        rating: 4.9,
        reviews: 98,
        totalOrders: 156,
        revenue: 49920,
        images: ['mango1.jpg'],
        description: 'Premium Alphonso mangoes from Ratnagiri',
        tags: ['premium', 'seasonal', 'export-quality'],
        featured: true,
        createdAt: '2024-03-10',
        updatedAt: '2024-12-25',
      },
      {
        id: 4,
        name: 'A2 Gir Cow Milk (1L)',
        farmer: 'Divine Dairy',
        farmerId: 4,
        category: 'Dairy',
        subCategory: 'Milk',
        price: 95,
        originalPrice: 110,
        unit: 'liter',
        stock: 300,
        minOrder: 2,
        status: 'active',
        moderationStatus: 'approved',
        rating: 4.6,
        reviews: 87,
        totalOrders: 134,
        revenue: 12730,
        images: ['milk1.jpg'],
        description: 'Pure A2 milk from Gir cows',
        tags: ['A2', 'gir-cow', 'fresh'],
        featured: false,
        createdAt: '2024-01-25',
        updatedAt: '2024-12-28',
      },
      {
        id: 5,
        name: 'Organic Turmeric Powder (100g)',
        farmer: 'Spice Garden',
        farmerId: 5,
        category: 'Spices',
        subCategory: 'Turmeric',
        price: 120,
        originalPrice: 150,
        unit: 'pack',
        stock: 150,
        minOrder: 1,
        status: 'active',
        moderationStatus: 'pending',
        rating: 4.8,
        reviews: 56,
        totalOrders: 112,
        revenue: 13440,
        images: ['turmeric1.jpg'],
        description: 'High curcumin organic turmeric',
        tags: ['organic', 'high-curcumin', 'spice'],
        featured: false,
        createdAt: '2024-12-01',
        updatedAt: '2024-12-24',
      },
      {
        id: 6,
        name: 'Basmati Rice (5kg)',
        farmer: 'Golden Grains',
        farmerId: 6,
        category: 'Grains',
        subCategory: 'Rice',
        price: 450,
        originalPrice: 550,
        unit: 'pack',
        stock: 100,
        minOrder: 1,
        status: 'active',
        moderationStatus: 'approved',
        rating: 4.5,
        reviews: 112,
        totalOrders: 89,
        revenue: 40050,
        images: ['rice1.jpg'],
        description: 'Aged premium basmati rice',
        tags: ['aged', 'premium', 'aromatic'],
        featured: true,
        createdAt: '2024-02-10',
        updatedAt: '2024-12-22',
      },
      {
        id: 7,
        name: 'Fresh Spinach (500g)',
        farmer: 'Nature\'s Basket',
        farmerId: 8,
        category: 'Vegetables',
        subCategory: 'Leafy Greens',
        price: 45,
        originalPrice: 60,
        unit: 'bunch',
        stock: 200,
        minOrder: 1,
        status: 'inactive',
        moderationStatus: 'approved',
        rating: 4.3,
        reviews: 45,
        totalOrders: 67,
        revenue: 3015,
        images: ['spinach1.jpg'],
        description: 'Fresh organic spinach leaves',
        tags: ['organic', 'leafy', 'iron-rich'],
        featured: false,
        createdAt: '2024-03-05',
        updatedAt: '2024-12-15',
      },
      {
        id: 8,
        name: 'Desi Ghee (500ml)',
        farmer: 'Divine Dairy',
        farmerId: 4,
        category: 'Dairy',
        subCategory: 'Ghee',
        price: 350,
        originalPrice: 420,
        unit: 'jar',
        stock: 80,
        minOrder: 1,
        status: 'active',
        moderationStatus: 'rejected',
        rating: 4.7,
        reviews: 78,
        totalOrders: 56,
        revenue: 19600,
        images: ['ghee1.jpg'],
        description: 'Traditional bilona ghee from A2 milk',
        tags: ['bilona', 'A2', 'traditional'],
        featured: false,
        createdAt: '2024-11-20',
        updatedAt: '2024-12-10',
      },
    ];

    // Use context products if available, otherwise use mock data
    const contextProducts = allProductsContext?.map((p, index) => ({
      id: p.id || index + 100,
      name: p.name,
      farmer: p.farmerName || 'Unknown Farmer',
      farmerId: p.farmerId,
      category: p.category,
      subCategory: p.subCategory,
      price: p.price,
      originalPrice: p.originalPrice || Math.round(p.price * 1.2),
      unit: p.unit || 'kg',
      stock: p.stock || 0,
      minOrder: p.minOrder || 1,
      status: p.status || 'active',
      moderationStatus: p.moderationStatus || 'approved',
      rating: p.rating || 0,
      reviews: p.reviews || 0,
      totalOrders: p.orders || 0,
      revenue: (p.orders || 0) * (p.price || 0),
      images: p.images || [],
      description: p.description || '',
      tags: p.tags || [],
      featured: p.featured || false,
      createdAt: p.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: p.updatedAt || new Date().toISOString().split('T')[0],
    })) || [];

    return [...contextProducts, ...mockProducts];
  }, [allProductsContext]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesSearch = !searchQuery ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.farmer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = !filters.status || product.status === filters.status;
      const matchesModeration = !filters.moderationStatus || product.moderationStatus === filters.moderationStatus;
      const matchesCategory = !filters.category || product.category === filters.category;
      const matchesFarmer = !filters.farmer || product.farmer === filters.farmer;
      const matchesPrice = (!filterValues.priceRange.min || product.price >= parseFloat(filterValues.priceRange.min)) &&
        (!filterValues.priceRange.max || product.price <= parseFloat(filterValues.priceRange.max));

      return matchesSearch && matchesStatus && matchesModeration && matchesCategory && matchesFarmer && matchesPrice;
    });
  }, [allProducts, searchQuery, filters, filterValues]);

  const columns = useMemo(() => [
    {
      key: 'image',
      label: '',
      width: '60px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-products__image">
          {row.images && row.images.length > 0 ? (
            <img src={`/images/${row.images[0]}`} alt={row.name} onError={(e) => e.target.style.display = 'none'} />
          ) : (
            <div className="admin-products__image-placeholder">
              <Image size={20} />
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'product',
      label: 'Product',
      width: '300px',
      render: (_, row) => (
        <div className="admin-products__product-cell">
          <div className="admin-products__product-info">
            <span className="admin-products__product-name">{row.name}</span>
            <span className="admin-products__product-farmer">{row.farmer}</span>
          </div>
          <div className="admin-products__product-meta">
            <span className="admin-products__category-tag">{row.category}</span>
            {row.featured && <span className="admin-products__featured-tag"><Flag size={10} /> Featured</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'pricing',
      label: 'Pricing',
      align: 'center',
      width: '150px',
      render: (_, row) => (
        <div className="admin-products__pricing">
          <span className="admin-products__price">₹{row.price}</span>
          {row.originalPrice > row.price && (
            <span className="admin-products__original-price">₹{row.originalPrice}</span>
          )}
          <span className="admin-products__unit">/ {row.unit}</span>
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <div className="admin-products__stock">
          <span className={`admin-products__stock-value ${row.stock < 20 ? 'admin-products__stock-value--low' : ''}`}>
            {row.stock}
          </span>
          <span className="admin-products__stock-label">in stock</span>
          {row.stock < 20 && <AlertTriangle size={12} className="admin-products__stock-warning" title="Low stock" />}
        </div>
      ),
    },
    {
      key: 'moderation',
      label: 'Moderation',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <span className={`admin-products__moderation-badge admin-products__moderation-badge--${row.moderationStatus}`}>
          {row.moderationStatus === 'approved' && <CheckCircle size={14} />}
          {row.moderationStatus === 'pending' && <Clock size={14} />}
          {row.moderationStatus === 'rejected' && <XCircle size={14} />}
          {row.moderationStatus.charAt(0).toUpperCase() + row.moderationStatus.slice(1)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '110px',
      render: (_, row) => (
        <span className={`admin-products__status-badge admin-products__status-badge--${row.status}`}>
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'performance',
      label: 'Performance',
      align: 'center',
      width: '180px',
      render: (_, row) => (
        <div className="admin-products__performance">
          <div className="admin-products__perf-row">
            <span className="admin-products__perf-item">
              <Truck size={14} /> {row.totalOrders}
            </span>
            <span className="admin-products__perf-item">
              <Star size={14} fill="#fbbf24" className="admin-products__star" /> {row.rating || '-'}
            </span>
          </div>
          <div className="admin-products__perf-row">
            <span className="admin-products__perf-item">
              <DollarSign size={14} /> ₹{row.revenue.toLocaleString()}
            </span>
            <span className="admin-products__perf-item">
              <Tag size={14} /> {row.reviews} reviews
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Dates',
      width: '160px',
      render: (_, row) => (
        <div className="admin-products__dates">
          <div><span className="admin-products__date-label">Created</span> {new Date(row.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</div>
          <div><span className="admin-products__date-label">Updated</span> {new Date(row.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <div className="admin-products__actions">
          <button className="admin-products__action-btn" onClick={() => handleView(row)} aria-label="View" title="View">
            <Eye size={16} />
          </button>
          <button className="admin-products__action-btn" onClick={() => handleEdit(row)} aria-label="Edit" title="Edit">
            <Edit size={16} />
          </button>
          <div className="admin-products__dropdown">
            <button className="admin-products__action-btn admin-products__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-products__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit Product
                </button>
                {row.moderationStatus === 'pending' && (
                  <>
                    <button role="menuitem" onClick={() => handleApprove(row)}>
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button role="menuitem" className="admin-products__dropdown-item--warning" onClick={() => handleReject(row)}>
                      <XCircle size={14} /> Reject
                    </button>
                  </>
                )}
                {row.moderationStatus === 'approved' && row.status === 'active' && (
                  <>
                    <button role="menuitem" onClick={() => handleFeature(row)}>
                      {row.featured ? <Shield size={14} /> : <Flag size={14} />}
                      {row.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button role="menuitem" onClick={() => handleDeactivate(row)}>
                      <XCircle size={14} /> Deactivate
                    </button>
                  </>
                )}
                {row.status === 'inactive' && (
                  <button role="menuitem" onClick={() => handleActivate(row)}>
                    <CheckCircle size={14} /> Activate
                  </button>
                )}
                <hr />
                <button role="menuitem" className="admin-products__dropdown-item--danger" onClick={() => handleDelete(row)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ], []);

  const handleDropdownToggle = (e, id) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const handleSearch = (query) => setSearchQuery(query);

  const handleFilterChange = (newValues) => setFilterValues(newValues);

  const handleClearFilters = () => {
    setFilterValues({
      status: '',
      category: '',
      farmer: '',
      priceRange: { min: '', max: '' },
      dateRange: { start: '', end: '' },
    });
    setSearchQuery('');
  };

  const handleApplyFilters = () => {
    setFilters({ ...filterValues });
    setShowFilters(false);
  };

  const handleSelectionChange = (selected) => setSelectedRows(selected);

  const handleBulkAction = (action) => {
    if (selectedRows.length === 0) return;
    if (confirm(`${action} ${selectedRows.length} selected products?`)) {
      alert(`${action} completed for ${selectedRows.length} products`);
      setSelectedRows([]);
    }
  };

  const handleView = (row) => alert(`View product: ${row.name} by ${row.farmer}`);
  const handleEdit = (row) => {
    setEditingProduct(row);
    setEditForm({
      name: row.name,
      price: row.price,
      originalPrice: row.originalPrice,
      stock: row.stock,
      unit: row.unit,
      category: row.category,
      description: row.description,
    });
    setFormErrors({});
  };
  const handleApprove = (row) => { if (confirm(`Approve product ${row.name}?`)) alert(`Product ${row.name} approved!`); };
  const handleReject = (row) => { const reason = prompt(`Reject product ${row.name}. Reason:`); if (reason) alert(`Product ${row.name} rejected. Reason: ${reason}`); };
  const handleFeature = (row) => alert(`${row.featured ? 'Unfeatured' : 'Featured'} product: ${row.name}`);
  const handleDeactivate = (row) => { if (confirm(`Deactivate product ${row.name}?`)) alert(`Product ${row.name} deactivated!`); };
  const handleActivate = (row) => { if (confirm(`Activate product ${row.name}?`)) alert(`Product ${row.name} activated!`); };
  const handleDelete = (row) => { if (confirm(`Delete product ${row.name}? This action cannot be undone.`)) alert(`Product ${row.name} deleted!`); };

  const handleSaveProduct = () => {
    if (!validateForm()) return;

    if (editingProduct) {
      alert(`Updated product: ${editForm.name}`);
    } else {
      alert(`Created product: ${editForm.name}`);
    }
    setEditingProduct(null);
    resetForm();
  };

  const filterConfig = useMemo(() => [
    {
      key: 'moderationStatus',
      label: 'Moderation',
      type: 'select',
      options: [
        { value: 'approved', label: 'Approved' },
        { value: 'pending', label: 'Pending' },
        { value: 'rejected', label: 'Rejected' },
      ],
      width: '160px',
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'out_of_stock', label: 'Out of Stock' },
      ],
      width: '160px',
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: [
        { value: 'Vegetables', label: 'Vegetables' },
        { value: 'Fruits', label: 'Fruits' },
        { value: 'Grains', label: 'Grains' },
        { value: 'Dairy', label: 'Dairy' },
        { value: 'Spices', label: 'Spices' },
        { value: 'Others', label: 'Others' },
      ],
      width: '160px',
    },
    {
      key: 'priceRange',
      label: 'Price Range',
      type: 'range',
      min: 0,
      max: 10000,
      step: 10,
      width: '240px',
    },
    {
      key: 'dateRange',
      label: 'Created Date',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  // Get unique farmers for filter
  const farmers = useMemo(() => [...new Set(allProducts.map(p => p.farmer))], [allProducts]);

  // Stats
  const stats = useMemo(() => ({
    total: allProducts.length,
    active: allProducts.filter(p => p.status === 'active').length,
    pending: allProducts.filter(p => p.moderationStatus === 'pending').length,
    rejected: allProducts.filter(p => p.moderationStatus === 'rejected').length,
    lowStock: allProducts.filter(p => p.stock < 20).length,
    featured: allProducts.filter(p => p.featured).length,
  }), [allProducts]);

  return (
    <div className="admin-products">
      <div className="admin-products__header">
        <div>
          <h1 className="admin-products__title">Manage Products</h1>
          <p className="admin-products__subtitle">Product moderation, inventory, and management</p>
        </div>
        <button className="admin-products__btn admin-products__btn--primary" onClick={() => { setShowAddModal(true); resetForm(); }}>
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Product Stats */}
      <div className="admin-products__stats-bar">
        <div className="admin-products__stat-item admin-products__stat-item--total">
          <span className="admin-products__stat-value">{stats.total}</span>
          <span className="admin-products__stat-label">Total Products</span>
        </div>
        <div className="admin-products__stat-item admin-products__stat-item--active">
          <span className="admin-products__stat-value">{stats.active}</span>
          <span className="admin-products__stat-label">Active</span>
        </div>
        <div className="admin-products__stat-item admin-products__stat-item--pending">
          <span className="admin-products__stat-value">{stats.pending}</span>
          <span className="admin-products__stat-label">Pending Review</span>
        </div>
        <div className="admin-products__stat-item admin-products__stat-item--rejected">
          <span className="admin-products__stat-value">{stats.rejected}</span>
          <span className="admin-products__stat-label">Rejected</span>
        </div>
        <div className="admin-products__stat-item admin-products__stat-item--lowstock">
          <span className="admin-products__stat-value">{stats.lowStock}</span>
          <span className="admin-products__stat-label">Low Stock</span>
        </div>
        <div className="admin-products__stat-item admin-products__stat-item--featured">
          <span className="admin-products__stat-value">{stats.featured}</span>
          <span className="admin-products__stat-label">Featured</span>
        </div>
      </div>

      <div className="admin-products__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by name, farmer, category, description..."
          showFilterButton={true}
          onFilterClick={() => setShowFilters(!showFilters)}
          filterButtonActive={showFilters}
        />

        {showFilters && (
          <AdminFilters
            filters={filterConfig}
            values={filterValues}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            onApply={handleApplyFilters}
            collapsed={false}
          />
        )}
      </div>

      <AdminTable
        columns={columns}
        data={filteredProducts}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No products found matching your criteria"
        loading={false}
      />

      {selectedRows.length > 0 && (
        <div className="admin-products__bulk-actions">
          <span>{selectedRows.length} products selected</span>
          <div className="admin-products__bulk-buttons">
            <button className="admin-products__bulk-btn" onClick={() => handleBulkAction('Approve')}>
              Approve
            </button>
            <button className="admin-products__bulk-btn" onClick={() => handleBulkAction('Feature')}>
              Feature
            </button>
            <button className="admin-products__bulk-btn" onClick={() => handleBulkAction('Deactivate')}>
              Deactivate
            </button>
            <button className="admin-products__bulk-btn admin-products__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              Delete
            </button>
            <button className="admin-products__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {(editingProduct || showAddModal) && (
        <div className="admin-products__modal-overlay" onClick={() => { setEditingProduct(null); setShowAddModal(false); }}>
          <div className="admin-products__modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-products__modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="admin-products__modal-close" onClick={() => { setEditingProduct(null); setShowAddModal(false); }}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="admin-products__modal-body">
              <div className="admin-products__form-group">
                <label htmlFor="prod-name">Product Name *</label>
                <input
                  id="prod-name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) => {
                    setEditForm({ ...editForm, name: e.target.value });
                    if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                  }}
                  placeholder="Enter product name"
                  required
                  aria-describedby={formErrors.name ? 'prod-name-error' : undefined}
                />
                {formErrors.name && <ErrorMessage message={formErrors.name} type="error" />}
              </div>
              <div className="admin-products__form-group">
                <label htmlFor="prod-description">Description</label>
                <textarea
                  id="prod-description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Enter product description"
                  rows={3}
                />
              </div>
              <div className="admin-products__form-row">
                <div className="admin-products__form-group">
                  <label htmlFor="prod-category">Category *</label>
                  <select
                    id="prod-category"
                    value={editForm.category}
                    onChange={(e) => {
                      setEditForm({ ...editForm, category: e.target.value });
                      if (formErrors.category) setFormErrors(prev => ({ ...prev, category: '' }));
                    }}
                    aria-describedby={formErrors.category ? 'prod-category-error' : undefined}
                  >
                    <option value="">Select Category</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Grains">Grains</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Spices">Spices</option>
                    <option value="Others">Others</option>
                  </select>
                  {formErrors.category && <ErrorMessage message={formErrors.category} type="error" />}
                </div>
                <div className="admin-products__form-group">
                  <label htmlFor="prod-unit">Unit *</label>
                  <select
                    id="prod-unit"
                    value={editForm.unit}
                    onChange={(e) => {
                      setEditForm({ ...editForm, unit: e.target.value });
                      if (formErrors.unit) setFormErrors(prev => ({ ...prev, unit: '' }));
                    }}
                    aria-describedby={formErrors.unit ? 'prod-unit-error' : undefined}
                  >
                    <option value="">Select Unit</option>
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="liter">liter</option>
                    <option value="ml">ml</option>
                    <option value="pack">pack</option>
                    <option value="piece">piece</option>
                    <option value="dozen">dozen</option>
                  </select>
                  {formErrors.unit && <ErrorMessage message={formErrors.unit} type="error" />}
                </div>
              </div>
              <div className="admin-products__form-row">
                <div className="admin-products__form-group">
                  <label htmlFor="prod-price">Price (₹) *</label>
                  <input
                    id="prod-price"
                    type="number"
                    min="0"
                    step="0.5"
                    value={editForm.price}
                    onChange={(e) => {
                      setEditForm({ ...editForm, price: e.target.value });
                      if (formErrors.price) setFormErrors(prev => ({ ...prev, price: '' }));
                    }}
                    placeholder="0.00"
                    required
                    aria-describedby={formErrors.price ? 'prod-price-error' : undefined}
                  />
                  {formErrors.price && <ErrorMessage message={formErrors.price} type="error" />}
                </div>
                <div className="admin-products__form-group">
                  <label htmlFor="prod-original-price">Original Price (₹)</label>
                  <input
                    id="prod-original-price"
                    type="number"
                    min="0"
                    step="0.5"
                    value={editForm.originalPrice}
                    onChange={(e) => {
                      setEditForm({ ...editForm, originalPrice: e.target.value });
                      if (formErrors.originalPrice) setFormErrors(prev => ({ ...prev, originalPrice: '' }));
                    }}
                    placeholder="0.00"
                    aria-describedby={formErrors.originalPrice ? 'prod-original-price-error' : undefined}
                  />
                  {formErrors.originalPrice && <ErrorMessage message={formErrors.originalPrice} type="error" />}
                </div>
              </div>
              <div className="admin-products__form-group">
                <label htmlFor="prod-stock">Stock Quantity</label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={editForm.stock}
                  onChange={(e) => {
                    setEditForm({ ...editForm, stock: e.target.value });
                    if (formErrors.stock) setFormErrors(prev => ({ ...prev, stock: '' }));
                  }}
                  placeholder="0"
                  aria-describedby={formErrors.stock ? 'prod-stock-error' : undefined}
                />
                {formErrors.stock && <ErrorMessage message={formErrors.stock} type="error" />}
              </div>
            </div>
            <div className="admin-products__modal-footer">
              <button className="admin-products__btn admin-products__btn--secondary" onClick={() => { setEditingProduct(null); setShowAddModal(false); }}>
                Cancel
              </button>
              <button className="admin-products__btn admin-products__btn--primary" onClick={handleSaveProduct}>
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;