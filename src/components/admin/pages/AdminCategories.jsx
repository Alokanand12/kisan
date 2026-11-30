import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  ArrowUpDown,
  Tag,
  Package,
  DollarSign,
  TrendingUp,
  TrendingDown,
  GripVertical,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useProducts } from '../../../context/ProductContext';
import { useLanguage } from '../../../context/LanguageContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateNumber } from '../../../utils/validation';
import { ErrorMessage } from '../../common/ErrorMessage';
import './AdminCategories.css';

function AdminCategories() {
  const { user } = useAuth();
  const { categories: contextCategories } = useProducts();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    status: '',
    parentCategory: '',
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', parentId: '', commission: '', sortOrder: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(editForm.name)) {
      newErrors.name = 'Category name is required';
    }

    const commissionValidation = validateNumber(editForm.commission, { min: 0, max: 50, allowEmpty: true });
    if (!commissionValidation.valid && editForm.commission !== '') {
      newErrors.commission = commissionValidation.error;
    }

    const sortOrderValidation = validateNumber(editForm.sortOrder, { min: 0, allowEmpty: true });
    if (!sortOrderValidation.valid && editForm.sortOrder !== '') {
      newErrors.sortOrder = sortOrderValidation.error;
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setEditForm({ name: '', description: '', parentId: '', commission: '', sortOrder: '' });
    setFormErrors({});
  };

  // Mock category data with hierarchy
  const allCategories = useMemo(() => {
    const mockCategories = [
      {
        id: 1,
        name: 'Vegetables',
        slug: 'vegetables',
        description: 'Fresh vegetables and leafy greens',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🥬',
        image: '/images/categories/vegetables.jpg',
        status: 'active',
        featured: true,
        sortOrder: 1,
        commission: 5,
        productCount: 89,
        totalRevenue: 2340000,
        avgRating: 4.5,
        children: [
          { id: 11, name: 'Leafy Greens', slug: 'leafy-greens', description: 'Spinach, lettuce, kale, etc.', parentId: 1, parentName: 'Vegetables', level: 1, productCount: 23, totalRevenue: 567000, avgRating: 4.4, status: 'active', commission: 5, sortOrder: 1 },
          { id: 12, name: 'Root Vegetables', slug: 'root-vegetables', description: 'Carrots, potatoes, onions, etc.', parentId: 1, parentName: 'Vegetables', level: 1, productCount: 34, totalRevenue: 892000, avgRating: 4.6, status: 'active', commission: 5, sortOrder: 2 },
          { id: 13, name: 'Seasonal Vegetables', slug: 'seasonal-vegetables', description: 'Seasonal produce', parentId: 1, parentName: 'Vegetables', level: 1, productCount: 32, totalRevenue: 881000, avgRating: 4.5, status: 'active', commission: 5, sortOrder: 3 },
        ],
      },
      {
        id: 2,
        name: 'Fruits',
        slug: 'fruits',
        description: 'Fresh fruits and seasonal produce',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🍎',
        image: '/images/categories/fruits.jpg',
        status: 'active',
        featured: true,
        sortOrder: 2,
        commission: 6,
        productCount: 67,
        totalRevenue: 1890000,
        avgRating: 4.7,
        children: [
          { id: 21, name: 'Tropical Fruits', slug: 'tropical-fruits', description: 'Mangoes, bananas, pineapples', parentId: 2, parentName: 'Fruits', level: 1, productCount: 28, totalRevenue: 789000, avgRating: 4.8, status: 'active', commission: 6, sortOrder: 1 },
          { id: 22, name: 'Citrus Fruits', slug: 'citrus-fruits', description: 'Oranges, lemons, limes', parentId: 2, parentName: 'Fruits', level: 1, productCount: 19, totalRevenue: 456000, avgRating: 4.6, status: 'active', commission: 6, sortOrder: 2 },
          { id: 23, name: 'Berries', slug: 'berries', description: 'Strawberries, blueberries, etc.', parentId: 2, parentName: 'Fruits', level: 1, productCount: 20, totalRevenue: 645000, avgRating: 4.7, status: 'active', commission: 6, sortOrder: 3 },
        ],
      },
      {
        id: 3,
        name: 'Grains & Pulses',
        slug: 'grains-pulses',
        description: 'Rice, wheat, dals, and other grains',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🌾',
        image: '/images/categories/grains.jpg',
        status: 'active',
        featured: true,
        sortOrder: 3,
        commission: 4,
        productCount: 45,
        totalRevenue: 1560000,
        avgRating: 4.4,
        children: [
          { id: 31, name: 'Rice Varieties', slug: 'rice-varieties', description: 'Basmati, sona masoori, etc.', parentId: 3, parentName: 'Grains & Pulses', level: 1, productCount: 18, totalRevenue: 678000, avgRating: 4.5, status: 'active', commission: 4, sortOrder: 1 },
          { id: 32, name: 'Wheat & Flour', slug: 'wheat-flour', description: 'Whole wheat, atta, maida', parentId: 3, parentName: 'Grains & Pulses', level: 1, productCount: 15, totalRevenue: 523000, avgRating: 4.3, status: 'active', commission: 4, sortOrder: 2 },
          { id: 33, name: 'Pulses & Dals', slug: 'pulses-dals', description: 'Toor, moong, chana, urad', parentId: 3, parentName: 'Grains & Pulses', level: 1, productCount: 12, totalRevenue: 359000, avgRating: 4.4, status: 'active', commission: 4, sortOrder: 3 },
        ],
      },
      {
        id: 4,
        name: 'Dairy & Eggs',
        slug: 'dairy-eggs',
        description: 'Milk, cheese, yogurt, eggs, and dairy products',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🥛',
        image: '/images/categories/dairy.jpg',
        status: 'active',
        featured: false,
        sortOrder: 4,
        commission: 5,
        productCount: 34,
        totalRevenue: 1230000,
        avgRating: 4.6,
        children: [
          { id: 41, name: 'Milk', slug: 'milk', description: 'Fresh milk varieties', parentId: 4, parentName: 'Dairy & Eggs', level: 1, productCount: 12, totalRevenue: 456000, avgRating: 4.7, status: 'active', commission: 5, sortOrder: 1 },
          { id: 42, name: 'Cheese & Paneer', slug: 'cheese-paneer', description: 'Cottage cheese, processed cheese', parentId: 4, parentName: 'Dairy & Eggs', level: 1, productCount: 10, totalRevenue: 389000, avgRating: 4.5, status: 'active', commission: 5, sortOrder: 2 },
          { id: 43, name: 'Yogurt & Buttermilk', slug: 'yogurt-buttermilk', description: 'Curd, buttermilk, lassi', parentId: 4, parentName: 'Dairy & Eggs', level: 1, productCount: 8, totalRevenue: 234000, avgRating: 4.6, status: 'active', commission: 5, sortOrder: 3 },
          { id: 44, name: 'Eggs', slug: 'eggs', description: 'Farm fresh eggs', parentId: 4, parentName: 'Dairy & Eggs', level: 1, productCount: 4, totalRevenue: 151000, avgRating: 4.4, status: 'active', commission: 5, sortOrder: 4 },
        ],
      },
      {
        id: 5,
        name: 'Spices & Condiments',
        slug: 'spices-condiments',
        description: 'Whole spices, ground spices, and condiments',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🌶️',
        image: '/images/categories/spices.jpg',
        status: 'active',
        featured: true,
        sortOrder: 5,
        commission: 7,
        productCount: 28,
        totalRevenue: 678000,
        avgRating: 4.8,
        children: [
          { id: 51, name: 'Whole Spices', slug: 'whole-spices', description: 'Cumin, coriander, mustard seeds', parentId: 5, parentName: 'Spices & Condiments', level: 1, productCount: 12, totalRevenue: 289000, avgRating: 4.8, status: 'active', commission: 7, sortOrder: 1 },
          { id: 52, name: 'Ground Spices', slug: 'ground-spices', description: 'Turmeric, chili, garam masala', parentId: 5, parentName: 'Spices & Condiments', level: 1, productCount: 10, totalRevenue: 234000, avgRating: 4.7, status: 'active', commission: 7, sortOrder: 2 },
          { id: 53, name: 'Condiments', slug: 'condiments', description: 'Sauces, pickles, chutneys', parentId: 5, parentName: 'Spices & Condiments', level: 1, productCount: 6, totalRevenue: 155000, avgRating: 4.6, status: 'active', commission: 7, sortOrder: 3 },
        ],
      },
      {
        id: 6,
        name: 'Organic Products',
        slug: 'organic-products',
        description: 'Certified organic produce and products',
        parentId: null,
        parentName: null,
        level: 0,
        icon: '🌿',
        image: '/images/categories/organic.jpg',
        status: 'active',
        featured: true,
        sortOrder: 6,
        commission: 8,
        productCount: 57,
        totalRevenue: 2100000,
        avgRating: 4.9,
        children: [],
      },
    ];

    // Flatten categories for table display
    const flattenCategories = (categories, parent = null) => {
      const result = [];
      categories.forEach(cat => {
        const catWithParent = { ...cat, parentId: parent?.id || null, parentName: parent?.name || null };
        result.push(catWithParent);
        if (cat.children && cat.children.length > 0) {
          result.push(...flattenCategories(cat.children, cat));
        }
      });
      return result;
    };

    return flattenCategories(mockCategories);
  }, [contextCategories]);

  const filteredCategories = useMemo(() => {
    return allCategories.filter((category) => {
      const matchesSearch = !searchQuery ||
        category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.slug.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = !filters.status || category.status === filters.status;
      const matchesParent = !filters.parentCategory || category.parentId === (filters.parentCategory ? parseInt(filters.parentCategory) : null);

      return matchesSearch && matchesStatus && matchesParent;
    });
  }, [allCategories, searchQuery, filters]);

  const parentCategories = useMemo(() => allCategories.filter(c => c.level === 0), [allCategories]);

  const columns = useMemo(() => [
    {
      key: 'icon',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-categories__icon">
          <span role="img" aria-label={row.name}>{row.icon || '📦'}</span>
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Category',
      width: '300px',
      render: (_, row) => (
        <div className="admin-categories__name-cell">
          <div className="admin-categories__name-wrapper" style={{ paddingLeft: `${row.level * 20}px` }}>
            {row.level > 0 && <span className="admin-categories__indent">└─ </span>}
            <span className="admin-categories__category-name">{row.name}</span>
            {row.featured && <span className="admin-categories__featured-badge">Featured</span>}
          </div>
          <div className="admin-categories__meta">
            <span className="admin-categories__slug">{row.slug}</span>
            {row.parentName && <span className="admin-categories__parent">← {row.parentName}</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <span className={`admin-categories__status-badge admin-categories__status-badge--${row.status}`}>
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'products',
      label: 'Products',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <div className="admin-categories__products">
          <Package size={16} />
          <span>{row.productCount}</span>
        </div>
      ),
    },
    {
      key: 'revenue',
      label: 'Revenue',
      align: 'right',
      width: '140px',
      render: (_, row) => (
        <div className="admin-categories__revenue">
          <span className="admin-categories__revenue-total">₹{(row.totalRevenue / 100000).toFixed(1)}L</span>
          <span className="admin-categories__revenue-commission">Commission: {row.commission}%</span>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Avg Rating',
      align: 'center',
      width: '110px',
      render: (_, row) => (
        row.avgRating > 0 ? (
          <div className="admin-categories__rating">
            <TrendingUp size={14} fill="#123d2b" className="admin-categories__trend" />
            <span>{row.avgRating.toFixed(1)}</span>
          </div>
        ) : (
          <span className="admin-categories__no-rating">—</span>
        )
      ),
    },
    {
      key: 'sortOrder',
      label: 'Sort Order',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <div className="admin-categories__sort">
          <span>{row.sortOrder}</span>
          <button className="admin-categories__sort-btn" onClick={() => handleMoveUp(row)} aria-label="Move up" title="Move Up">
            <TrendingUp size={12} />
          </button>
          <button className="admin-categories__sort-btn" onClick={() => handleMoveDown(row)} aria-label="Move down" title="Move Down">
            <TrendingDown size={12} />
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <div className="admin-categories__actions">
          <button className="admin-categories__action-btn" onClick={() => handleView(row)} aria-label="View" title="View">
            <Eye size={16} />
          </button>
          <button className="admin-categories__action-btn" onClick={() => handleEdit(row)} aria-label="Edit" title="Edit">
            <Edit size={16} />
          </button>
          <button className="admin-categories__action-btn" onClick={() => handleAddChild(row)} aria-label="Add subcategory" title="Add Subcategory">
            <Plus size={16} />
          </button>
          <div className="admin-categories__dropdown">
            <button className="admin-categories__action-btn admin-categories__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-categories__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit Category
                </button>
                <button role="menuitem" onClick={() => handleAddChild(row)}>
                  <Plus size={14} /> Add Subcategory
                </button>
                <hr />
                <button role="menuitem" onClick={() => handleToggleStatus(row)}>
                  {row.status === 'active' ? (
                    <>
                      <XCircle size={14} /> Deactivate
                    </>
                  ) : (
                    <>
                      <CheckCircle size={14} /> Activate
                    </>
                  )}
                </button>
                <button role="menuitem" onClick={() => handleToggleFeatured(row)}>
                  {row.featured ? (
                    <>
                      <Tag size={14} /> Unfeature
                    </>
                  ) : (
                    <>
                      <Tag size={14} /> Feature
                    </>
                  )}
                </button>
                <hr />
                <button role="menuitem" className="admin-categories__dropdown-item--danger" onClick={() => handleDelete(row)}>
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
      parentCategory: '',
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
    if (confirm(`${action} ${selectedRows.length} selected categories?`)) {
      alert(`${action} completed for ${selectedRows.length} categories`);
      setSelectedRows([]);
    }
  };

  const handleView = (row) => alert(`View category: ${row.name} (${row.level === 0 ? 'Main' : 'Subcategory'})`);
  const handleEdit = (row) => {
    setEditingCategory(row);
    setEditForm({
      name: row.name,
      description: row.description,
      parentId: row.parentId || '',
      commission: row.commission || '',
      sortOrder: row.sortOrder || '',
    });
    setFormErrors({});
  };
  const handleAddChild = (row) => {
    setShowAddModal(true);
    setEditingCategory(null);
    setEditForm({
      name: '',
      description: '',
      parentId: row.id,
      commission: row.commission || '5',
      sortOrder: '',
    });
    setFormErrors({});
  };
  const handleToggleStatus = (row) => {
    if (confirm(`${row.status === 'active' ? 'Deactivate' : 'Activate'} category ${row.name}?`)) {
      alert(`Category ${row.name} ${row.status === 'active' ? 'deactivated' : 'activated'}!`);
    }
  };
  const handleToggleFeatured = (row) => {
    alert(`Category ${row.name} ${row.featured ? 'unfeatured' : 'featured'}!`);
  };
  const handleDelete = (row) => {
    if (confirm(`Delete category ${row.name}? This action cannot be undone.`)) {
      alert(`Category ${row.name} deleted!`);
    }
  };
  const handleMoveUp = (row) => alert(`Move up: ${row.name}`);
  const handleMoveDown = (row) => alert(`Move down: ${row.name}`);

  const handleSaveCategory = () => {
    if (!validateForm()) return;

    if (editingCategory) {
      alert(`Updated category: ${editForm.name}`);
    } else {
      alert(`Created category: ${editForm.name}`);
    }
    setEditingCategory(null);
    setShowAddModal(false);
    resetForm();
  };

  const filterConfig = useMemo(() => [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
      ],
      width: '160px',
    },
    {
      key: 'parentCategory',
      label: 'Parent Category',
      type: 'select',
      options: [
        { value: '', label: 'All (Main Categories)' },
        ...parentCategories.map(c => ({ value: c.id, label: c.name })),
      ],
      width: '220px',
    },
    {
      key: 'dateRange',
      label: 'Created Date',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], [parentCategories]);

  // Stats
  const stats = useMemo(() => ({
    total: allCategories.length,
    main: allCategories.filter(c => c.level === 0).length,
    sub: allCategories.filter(c => c.level > 0).length,
    active: allCategories.filter(c => c.status === 'active').length,
    featured: allCategories.filter(c => c.featured).length,
    totalProducts: allCategories.reduce((sum, c) => sum + c.productCount, 0),
    totalRevenue: allCategories.reduce((sum, c) => sum + c.totalRevenue, 0),
  }), [allCategories]);

  return (
    <div className="admin-categories">
      <div className="admin-categories__header">
        <div>
          <h1 className="admin-categories__title">Manage Categories</h1>
          <p className="admin-categories__subtitle">Category hierarchy, commission rates, and organization</p>
        </div>
        <button className="admin-categories__btn admin-categories__btn--primary" onClick={() => { setEditingCategory(null); setEditForm({ name: '', description: '', parentId: '', commission: '5', sortOrder: '' }); setShowAddModal(true); }}>
          <Plus size={18} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Category Stats */}
      <div className="admin-categories__stats-bar">
        <div className="admin-categories__stat-item admin-categories__stat-item--total">
          <span className="admin-categories__stat-value">{stats.total}</span>
          <span className="admin-categories__stat-label">Total Categories</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--main">
          <span className="admin-categories__stat-value">{stats.main}</span>
          <span className="admin-categories__stat-label">Main Categories</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--sub">
          <span className="admin-categories__stat-value">{stats.sub}</span>
          <span className="admin-categories__stat-label">Subcategories</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--active">
          <span className="admin-categories__stat-value">{stats.active}</span>
          <span className="admin-categories__stat-label">Active</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--featured">
          <span className="admin-categories__stat-value">{stats.featured}</span>
          <span className="admin-categories__stat-label">Featured</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--products">
          <span className="admin-categories__stat-value">{stats.totalProducts}</span>
          <span className="admin-categories__stat-label">Total Products</span>
        </div>
        <div className="admin-categories__stat-item admin-categories__stat-item--revenue">
          <span className="admin-categories__stat-value">₹{(stats.totalRevenue / 100000).toFixed(1)}L</span>
          <span className="admin-categories__stat-label">Total Revenue</span>
        </div>
      </div>

      <div className="admin-categories__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by name, slug, description..."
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
        data={filteredCategories}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 15, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No categories found matching your criteria"
        loading={false}
        sortable={true}
        defaultSortKey="sortOrder"
        defaultSortDirection="asc"
      />

      {selectedRows.length > 0 && (
        <div className="admin-categories__bulk-actions">
          <span>{selectedRows.length} categories selected</span>
          <div className="admin-categories__bulk-buttons">
            <button className="admin-categories__bulk-btn" onClick={() => handleBulkAction('Activate')}>
              Activate
            </button>
            <button className="admin-categories__bulk-btn" onClick={() => handleBulkAction('Deactivate')}>
              Deactivate
            </button>
            <button className="admin-categories__bulk-btn" onClick={() => handleBulkAction('Feature')}>
              Feature
            </button>
            <button className="admin-categories__bulk-btn admin-categories__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              Delete
            </button>
            <button className="admin-categories__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Category Modal */}
      {(editingCategory || showAddModal) && (
        <div className="admin-categories__modal-overlay" onClick={() => { setEditingCategory(null); setShowAddModal(false); }}>
          <div className="admin-categories__modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-categories__modal-header">
              <h3>{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
              <button className="admin-categories__modal-close" onClick={() => { setEditingCategory(null); setShowAddModal(false); }}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="admin-categories__modal-body">
              <div className="admin-categories__form-group">
                <label htmlFor="cat-name">Category Name *</label>
                <input
                  id="cat-name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) => {
                    setEditForm({ ...editForm, name: e.target.value });
                    if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                  }}
                  placeholder="Enter category name"
                  required
                  aria-describedby={formErrors.name ? 'cat-name-error' : undefined}
                />
                {formErrors.name && <ErrorMessage message={formErrors.name} type="error" />}
              </div>
              <div className="admin-categories__form-group">
                <label htmlFor="cat-description">Description</label>
                <textarea
                  id="cat-description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>
              <div className="admin-categories__form-group">
                <label htmlFor="cat-parent">Parent Category</label>
                <select
                  id="cat-parent"
                  value={editForm.parentId}
                  onChange={(e) => setEditForm({ ...editForm, parentId: e.target.value })}
                >
                  <option value="">-- Main Category (No Parent) --</option>
                  {parentCategories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="admin-categories__form-row">
                <div className="admin-categories__form-group">
                  <label htmlFor="cat-commission">Commission Rate (%)</label>
                  <input
                    id="cat-commission"
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    value={editForm.commission}
                    onChange={(e) => {
                      setEditForm({ ...editForm, commission: e.target.value });
                      if (formErrors.commission) setFormErrors(prev => ({ ...prev, commission: '' }));
                    }}
                    placeholder="5"
                    aria-describedby={formErrors.commission ? 'cat-commission-error' : undefined}
                  />
                  {formErrors.commission && <ErrorMessage message={formErrors.commission} type="error" />}
                </div>
                <div className="admin-categories__form-group">
                  <label htmlFor="cat-sort">Sort Order</label>
                  <input
                    id="cat-sort"
                    type="number"
                    min="0"
                    value={editForm.sortOrder}
                    onChange={(e) => {
                      setEditForm({ ...editForm, sortOrder: e.target.value });
                      if (formErrors.sortOrder) setFormErrors(prev => ({ ...prev, sortOrder: '' }));
                    }}
                    placeholder="0"
                    aria-describedby={formErrors.sortOrder ? 'cat-sort-error' : undefined}
                  />
                  {formErrors.sortOrder && <ErrorMessage message={formErrors.sortOrder} type="error" />}
                </div>
              </div>
            </div>
            <div className="admin-categories__modal-footer">
              <button className="admin-categories__btn admin-categories__btn--secondary" onClick={() => { setEditingCategory(null); setShowAddModal(false); }}>
                Cancel
              </button>
              <button className="admin-categories__btn admin-categories__btn--primary" onClick={handleSaveCategory}>
                {editingCategory ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;