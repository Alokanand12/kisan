import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, Search, Filter, MoreHorizontal, Edit, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import './AdminTable.css';

function AdminTable({
  columns,
  data,
  keyField = 'id',
  sortable = true,
  filterable = true,
  selectable = false,
  onRowClick,
  onSelectionChange,
  actions,
  emptyMessage = 'No data available',
  loading = false,
  pagination = true,
  pageSize = 10,
  showPageSizeSelector = true,
  pageSizeOptions = [10, 25, 50, 100],
  striped = true,
  hoverable = true,
  className = '',
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filters, setFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [pageSizeState, setPageSizeState] = useState(pageSize);

  const handleSort = useCallback((key) => {
    if (!sortable) return;
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setCurrentPage(1);
  }, [sortable]);

  const handleFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((size) => {
    setPageSizeState(size);
    setCurrentPage(1);
  }, []);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Apply filters
    if (filterable) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          const column = columns.find((c) => c.key === key);
          if (column?.filter) {
            result = result.filter((row) => column.filter(row[key], value));
          } else if (typeof row[key] === 'string') {
            result = result.filter((row) =>
              row[key]?.toLowerCase().includes(value.toLowerCase())
            );
          } else {
            result = result.filter((row) => row[key] === value);
          }
        }
      });
    }

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        const direction = sortConfig.direction === 'asc' ? 1 : -1;

        if (aVal === null || aVal === undefined) return 1 * direction;
        if (bVal === null || bVal === undefined) return -1 * direction;

        if (typeof aVal === 'string') {
          return aVal.localeCompare(bVal) * direction;
        }
        return (aVal - bVal) * direction;
      });
    }

    return result;
  }, [data, columns, filters, sortConfig, filterable]);

  // Pagination
  const paginatedData = useMemo(() => {
    if (!pagination) return filteredAndSortedData;
    const start = (currentPage - 1) * pageSizeState;
    return filteredAndSortedData.slice(start, start + pageSizeState);
  }, [filteredAndSortedData, pagination, currentPage, pageSizeState]);

  const totalPages = Math.ceil(filteredAndSortedData.length / pageSizeState) || 1;

  const handleSelectAll = useCallback(() => {
    if (selectedRows.size === filteredAndSortedData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredAndSortedData.map((row) => row[keyField])));
    }
  }, [selectedRows, filteredAndSortedData, keyField]);

  const handleSelectRow = useCallback((id) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleActionClick = (action, row, event) => {
    event.stopPropagation();
    action.onClick(row, event);
  };

  if (loading) {
    return (
      <div className={`admin-table-container ${className}`}>
        <div className="admin-table__loading" role="status" aria-label="Loading table data">
          <div className="admin-table__spinner" aria-hidden="true" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`admin-table-container ${className}`}>
      {/* Filters */}
      {filterable && columns.some((c) => c.filterable) && (
        <div className="admin-table__filters">
          {columns
            .filter((col) => col.filterable)
            .map((col) => (
              <div key={col.key} className="admin-table__filter-item">
                <label htmlFor={`filter-${col.key}`} className="admin-table__filter-label">
                  {col.label}
                </label>
                <input
                  type="text"
                  id={`filter-${col.key}`}
                  className="admin-table__filter-input"
                  placeholder={`Filter ${col.label}...`}
                  value={filters[col.key] || ''}
                  onChange={(e) => handleFilter(col.key, e.target.value)}
                  aria-label={`Filter by ${col.label}`}
                />
              </div>
            ))}
        </div>
      )}

      {/* Table */}
      <div className="admin-table__wrapper" role="region" aria-label="Data table" tabIndex={0}>
        <table className={`admin-table ${striped ? 'admin-table--striped' : ''} ${hoverable ? 'admin-table--hoverable' : ''}`}>
          <thead>
            <tr>
              {selectable && (
                <th className="admin-table__th admin-table__th--select" scope="col">
                  <input
                    type="checkbox"
                    className="admin-table__select-all"
                    checked={selectedRows.size === filteredAndSortedData.length && filteredAndSortedData.length > 0}
                    indeterminate={selectedRows.size > 0 && selectedRows.size < filteredAndSortedData.length}
                    onChange={handleSelectAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`admin-table__th ${col.align ? `admin-table__th--${col.align}` : ''} ${sortable && col.sortable !== false ? 'admin-table__th--sortable' : ''}`}
                  style={{ width: col.width, minWidth: col.minWidth }}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  aria-sort={sortConfig.key === col.key ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="admin-table__th-content">
                    <span>{col.label}</span>
                    {sortable && col.sortable !== false && sortConfig.key === col.key && (
                      <span className="admin-table__sort-icon" aria-hidden="true">
                        {sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {actions && actions.length > 0 && (
                <th className="admin-table__th admin-table__th--actions" scope="col">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0) + (actions && actions.length > 0 ? 1 : 0)} className="admin-table__empty">
                  <div className="admin-table__empty-content">
                    <Search size={32} aria-hidden="true" />
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              <AnimatePresence mode="popLayout">
                {paginatedData.map((row, rowIndex) => (
                  <motion.tr
                    key={row[keyField]}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2, delay: rowIndex * 0.03 }}
                    className={`admin-table__row ${selectedRows.has(row[keyField]) ? 'admin-table__row--selected' : ''}`}
                    onClick={() => onRowClick?.(row)}
                    style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  >
                    {selectable && (
                      <td className="admin-table__td admin-table__td--select">
                        <input
                          type="checkbox"
                          className="admin-table__select-row"
                          checked={selectedRows.has(row[keyField])}
                          onChange={() => handleSelectRow(row[keyField])}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select row ${rowIndex + 1}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`admin-table__td ${col.align ? `admin-table__td--${col.align}` : ''}`}
                      >
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                    {actions && actions.length > 0 && (
                      <td className="admin-table__td admin-table__td--actions">
                        <div className="admin-table__actions">
                          {actions.map((action, index) => (
                            <button
                              key={action.label || index}
                              type="button"
                              className={`admin-table__action-btn ${action.variant || ''}`}
                              onClick={(e) => handleActionClick(action, row, e)}
                              aria-label={action.label}
                              disabled={action.disabled?.(row)}
                            >
                              {action.icon && <action.icon size={16} aria-hidden="true" />}
                              {action.showLabel && <span>{action.label}</span>}
                            </button>
                          ))}
                          {actions.length > 3 && (
                            <div className="admin-table__action-dropdown">
                              <button
                                type="button"
                                className="admin-table__action-btn admin-table__action-btn--more"
                                aria-label="More actions"
                              >
                                <MoreHorizontal size={16} aria-hidden="true" />
                              </button>
                              <div className="admin-table__action-menu">
                                {actions.slice(3).map((action, index) => (
                                  <button
                                    key={action.label || index}
                                    type="button"
                                    className="admin-table__action-menu-item"
                                    onClick={(e) => handleActionClick(action, row, e)}
                                    disabled={action.disabled?.(row)}
                                  >
                                    {action.icon && <action.icon size={14} aria-hidden="true" />}
                                    <span>{action.label}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="admin-table__pagination" role="navigation" aria-label="Pagination">
          <div className="admin-table__pagination-info">
            Showing {(currentPage - 1) * pageSizeState + 1} to {Math.min(currentPage * pageSizeState, filteredAndSortedData.length)} of {filteredAndSortedData.length} entries
          </div>
          <div className="admin-table__pagination-controls">
            {showPageSizeSelector && (
              <div className="admin-table__page-size">
                <label htmlFor="page-size" className="admin-table__page-size-label">
                  Show
                </label>
                <select
                  id="page-size"
                  className="admin-table__page-size-select"
                  value={pageSizeState}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  aria-label="Entries per page"
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span className="admin-table__page-size-label">entries</span>
              </div>
            )}
            <div className="admin-table__page-buttons">
              <button
                type="button"
                className="admin-table__page-btn"
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                aria-label="First page"
                aria-disabled={currentPage === 1}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="admin-table__page-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                aria-disabled={currentPage === 1}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <div className="admin-table__page-numbers" role="group" aria-label="Page numbers">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      className={`admin-table__page-number ${currentPage === pageNum ? 'admin-table__page-number--active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                      aria-label={`Page ${pageNum}`}
                      aria-current={currentPage === pageNum ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="admin-table__page-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                aria-disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="admin-table__page-btn"
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                aria-label="Last page"
                aria-disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {pagination && (
        <div className="admin-table__selection-info" role="status" aria-live="polite">
          {selectedRows.size > 0 && (
            <span>{selectedRows.size} of {filteredAndSortedData.length} selected</span>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminTable;