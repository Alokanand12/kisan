import { useEffect, useMemo, useRef, useState } from 'react';
import { Edit2, Eye, QrCode, Search, ToggleLeft, ToggleRight, Trash2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Button from '../ui/Button';
import { applyProductImageFallback, getProductImageFallback } from '../../utils/productImageFallback';
import { getTraceabilityId, getTraceabilityUrl } from '../../utils/traceability';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy Products'];

function ProductManagement({
  products,
  onEdit,
  onDelete,
  onToggleAvailability,
  onAddNew,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [viewingProduct, setViewingProduct] = useState(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (!viewingProduct) return undefined;
    modalRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setViewingProduct(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingProduct]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQuery =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        (p.location && p.location.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [products, search, category]);

  return (
    <div className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>My products <span className="ks-fd-count">{filtered.length}</span></h3>
          <p className="ks-fd-muted">Manage only listings attached to this farmer account.</p>
        </div>
        <Button variant="primary" onClick={onAddNew}>
          + Add Product
        </Button>
      </div>

      <div className="ks-fd-toolbar">
        <div className="ks-fd-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search products or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search my products"
          />
        </div>

        <select
          className="ks-fd-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="ks-fd-empty">
          <p>{products.length === 0 ? 'You have no product listings yet.' : 'No products found matching your filter.'}</p>
          {products.length === 0 && <Button variant="primary" onClick={onAddNew}>Add your first product</Button>}
        </div>
      ) : (
        <div className="ks-fd-table-wrap">
          <table className="ks-fd-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="ks-fd-prod-cell">
                      <img
                        src={product.image || getProductImageFallback(product.category, product.name)}
                        alt={product.name}
                        className="ks-fd-prod-thumb"
                        loading="lazy"
                        onError={(event) => applyProductImageFallback(event, product.category, product.name)}
                      />
                      <span className="ks-fd-prod-name">{product.name}</span>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>
                    ₹{product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0}/{product.unit || 'kg'}
                  </td>
                  <td>
                    {product.quantity ?? 100} {product.unit || 'kg'}
                  </td>
                  <td>{product.location}</td>
                  <td>
                    <span
                      className={`ks-fd-badge ${
                        Number(product.quantity || 0) <= 0 || product.status === 'Out of Stock'
                          ? 'ks-fd-badge--warn'
                          : Number(product.quantity || 0) <= 10
                            ? 'ks-fd-badge--low'
                            : 'ks-fd-badge--success'
                      }`}
                    >
                      {Number(product.quantity || 0) <= 0 || product.status === 'Out of Stock'
                        ? 'Out of stock'
                        : Number(product.quantity || 0) <= 10
                          ? 'Low stock'
                          : 'Active'}
                    </span>
                  </td>
                  <td>
                    <div className="ks-fd-actions">
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        title="View Product"
                        aria-label={`View ${product.name}`}
                        onClick={() => setViewingProduct(product)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        title="Download QR / Print label"
                        aria-label={`Download QR label for ${product.name}`}
                        onClick={() => setViewingProduct(product)}
                      >
                        <QrCode size={16} />
                      </button>
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        title="Edit Product"
                        aria-label={`Edit ${product.name}`}
                        onClick={() => onEdit(product)}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        title="Toggle Availability"
                        aria-label={`Toggle availability for ${product.name}`}
                        onClick={() => onToggleAvailability(product.id)}
                      >
                        {product.status === 'Out of Stock' ? (
                          <ToggleLeft size={18} />
                        ) : (
                          <ToggleRight size={18} />
                        )}
                      </button>
                      <button
                        type="button"
                        className="ks-fd-icon-btn ks-fd-icon-btn--danger"
                        title="Delete Product"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => onDelete(product.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewingProduct && (
        <div className="ks-fd-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setViewingProduct(null);
        }}>
          <section ref={modalRef} tabIndex={-1} className="ks-fd-modal" role="dialog" aria-modal="true" aria-labelledby="farmer-product-detail-title">
            <div className="ks-fd-modal__header">
              <h3 id="farmer-product-detail-title">{viewingProduct.name}</h3>
              <button
                type="button"
                className="ks-fd-icon-btn"
                onClick={() => setViewingProduct(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={viewingProduct.image || getProductImageFallback(viewingProduct.category, viewingProduct.name)}
              alt={viewingProduct.name}
              className="ks-fd-modal__img"
              onError={(event) => applyProductImageFallback(event, viewingProduct.category, viewingProduct.name)}
            />
            <div className="ks-fd-modal__details">
              <p><strong>Category:</strong> {viewingProduct.category}</p>
              <p>
                <strong>Price:</strong> ₹{viewingProduct.pricePerUnit ?? viewingProduct.pricePerKg ?? viewingProduct.price ?? 0}/{viewingProduct.unit || 'kg'}
              </p>
              <p><strong>Quantity:</strong> {viewingProduct.quantity ?? 100} {viewingProduct.unit || 'kg'}</p>
              <p><strong>Location:</strong> {viewingProduct.location}</p>
              <p><strong>Status:</strong> {viewingProduct.status || 'Active'}</p>
              {viewingProduct.description && (
                <p><strong>Description:</strong> {viewingProduct.description}</p>
              )}
              <div style={{ marginTop: '12px', padding: '12px', border: '1px solid var(--color-border)', borderRadius: '10px', textAlign: 'center' }}>
                <QRCodeSVG
                  value={getTraceabilityUrl(viewingProduct.id)}
                  size={132}
                  level="M"
                  marginSize={2}
                  bgColor="#ffffff"
                  fgColor="#174D32"
                />
                <p style={{ margin: '6px 0', fontSize: '0.78rem', wordBreak: 'break-all' }}>
                  Traceability ID: <strong>{getTraceabilityId(viewingProduct.id)}</strong>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const url = getTraceabilityUrl(viewingProduct.id);
                    const win = window.open('', '_blank', 'width=420,height=520');
                    if (win) {
                      win.document.write(
                        `<html><head><title>QR Label - ${viewingProduct.name}</title></head><body style="font-family:sans-serif;text-align:center;padding:24px;"><h2>${viewingProduct.name}</h2><p>${viewingProduct.location || ''}</p><p style="font-family:monospace;font-size:12px;word-break:break-all;">${url}</p><p>Trace ID: <strong>${getTraceabilityId(viewingProduct.id)}</strong></p><button onclick="window.print()" style="margin-top:12px;padding:8px 16px;">Print Label</button></body></html>`,
                      );
                      win.document.close();
                    }
                  }}
                >
                  Download QR / Print label
                </Button>
              </div>
            </div>
            </section>
        </div>
      )}
    </div>
  );
}

export default ProductManagement;
