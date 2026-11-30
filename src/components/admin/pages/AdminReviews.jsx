import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  MessageSquare,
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
  Flag,
  User,
  Package,
  ThumbsUp,
  ThumbsDown,
  Shield,
  Award,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateNumber } from '../../../utils/validation';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import './AdminReviews.css';

function formatCategory(category) {
  return category.replace(/_/g, ' ').replace(/(^|\s)\S/g, (m) => m.toUpperCase());
}

function AdminReviews() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    type: '',
    status: '',
    rating: '',
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [activeTab, setActiveTab] = useState('product');

  // Modal states
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: null, // 'approve', 'reject', 'feature', 'flag', 'unflag', 'delete', 'assign', 'startWork', 'resolve', 'close', 'view'
    row: null,
  });
  const [formData, setFormData] = useState({
    reason: '',
    assignee: '',
    resolution: '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Mock reviews data
  const allProductReviews = useMemo(() => [
    {
      id: 1,
      type: 'product',
      product: 'Organic Tomatoes (1kg)',
      productId: 1,
      farmer: 'Green Fields Farm',
      customer: 'Priya Sharma',
      customerId: 2,
      rating: 5,
      title: 'Excellent quality tomatoes!',
      content: 'These tomatoes are incredibly fresh and flavorful. Best organic tomatoes I have bought online. Will definitely order again.',
      images: ['review_tomato_1.jpg'],
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 12,
      reportedCount: 0,
      isVerifiedPurchase: true,
      createdAt: '2024-12-20T14:30:00',
      updatedAt: '2024-12-20T14:30:00',
      farmerResponse: null,
    },
    {
      id: 2,
      type: 'product',
      product: 'Fresh Wheat Flour (5kg)',
      productId: 2,
      farmer: 'Golden Grains',
      customer: 'Amit Patel',
      customerId: 4,
      rating: 4,
      title: 'Good quality flour',
      content: 'The flour is fresh and makes soft rotis. Delivery was on time. Only giving 4 stars because packaging could be better.',
      images: [],
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 8,
      reportedCount: 0,
      isVerifiedPurchase: true,
      createdAt: '2024-12-19T10:15:00',
      updatedAt: '2024-12-19T10:15:00',
      farmerResponse: null,
    },
    {
      id: 3,
      type: 'product',
      product: 'Organic Spinach (500g)',
      productId: 3,
      farmer: 'Green Fields Farm',
      customer: 'Neha Singh',
      customerId: 5,
      rating: 3,
      title: 'Average quality',
      content: 'Spinach was a bit wilted when it arrived. Taste is okay but not as fresh as expected.',
      images: ['review_spinach_1.jpg'],
      status: 'pending',
      moderationStatus: 'pending',
      helpfulCount: 3,
      reportedCount: 1,
      isVerifiedPurchase: true,
      createdAt: '2024-12-18T16:45:00',
      updatedAt: '2024-12-18T16:45:00',
      farmerResponse: null,
    },
    {
      id: 4,
      type: 'product',
      product: 'Farm Fresh Eggs (12 pcs)',
      productId: 4,
      farmer: 'Sunrise Poultry',
      customer: 'Rahul Kumar',
      customerId: 6,
      rating: 5,
      title: 'Best eggs in town!',
      content: 'These eggs are amazing - bright orange yolks, very fresh. My kids love them. Highly recommend!',
      images: ['review_eggs_1.jpg', 'review_eggs_2.jpg'],
      status: 'featured',
      moderationStatus: 'approved',
      helpfulCount: 25,
      reportedCount: 0,
      isVerifiedPurchase: true,
      createdAt: '2024-12-17T09:30:00',
      updatedAt: '2024-12-17T09:30:00',
      farmerResponse: {
        content: 'Thank you so much for your kind words! We are glad your family enjoys our eggs.',
        createdAt: '2024-12-17T11:00:00',
      },
    },
    {
      id: 5,
      type: 'product',
      product: 'Organic Carrots (1kg)',
      productId: 5,
      farmer: 'Root Vegetables Co.',
      customer: 'Sneha Reddy',
      customerId: 7,
      rating: 2,
      title: 'Disappointed with quality',
      content: 'Carrots were soft and had brown spots. Not organic quality at all. Waste of money.',
      images: ['review_carrots_1.jpg'],
      status: 'flagged',
      moderationStatus: 'rejected',
      helpfulCount: 15,
      reportedCount: 5,
      isVerifiedPurchase: false,
      createdAt: '2024-12-16T13:20:00',
      updatedAt: '2024-12-16T13:20:00',
      farmerResponse: null,
    },
    {
      id: 6,
      type: 'product',
      product: 'Fresh Milk (1L)',
      productId: 6,
      farmer: 'Dairy Delight',
      customer: 'Vikram Joshi',
      customerId: 8,
      rating: 4,
      title: 'Good fresh milk',
      content: 'Milk is fresh and creamy. Delivery was on time. Good value for money.',
      images: [],
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 7,
      reportedCount: 0,
      isVerifiedPurchase: true,
      createdAt: '2024-12-15T07:45:00',
      updatedAt: '2024-12-15T07:45:00',
      farmerResponse: null,
    },
  ], []);

  const allFarmerReviews = useMemo(() => [
    {
      id: 1,
      type: 'farmer',
      farmer: 'Green Fields Farm',
      farmerId: 1,
      customer: 'Priya Sharma',
      customerId: 2,
      rating: 5,
      title: 'Excellent service and quality',
      content: 'Always deliver fresh produce on time. Very professional and responsive to queries.',
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 18,
      reportedCount: 0,
      createdAt: '2024-12-20T14:30:00',
      updatedAt: '2024-12-20T14:30:00',
    },
    {
      id: 2,
      type: 'farmer',
      farmer: 'Golden Grains',
      farmerId: 2,
      customer: 'Amit Patel',
      customerId: 4,
      rating: 4,
      title: 'Good quality grains',
      content: 'Wheat flour and rice are consistently good quality. Packaging could be improved.',
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 10,
      reportedCount: 0,
      createdAt: '2024-12-18T11:00:00',
      updatedAt: '2024-12-18T11:00:00',
    },
    {
      id: 3,
      type: 'farmer',
      farmer: 'Sunrise Poultry',
      farmerId: 3,
      customer: 'Rahul Kumar',
      customerId: 6,
      rating: 5,
      title: 'Best poultry products',
      content: 'Eggs and chicken are always fresh. Great customer service too.',
      status: 'featured',
      moderationStatus: 'approved',
      helpfulCount: 22,
      reportedCount: 0,
      createdAt: '2024-12-17T09:30:00',
      updatedAt: '2024-12-17T09:30:00',
    },
    {
      id: 4,
      type: 'farmer',
      farmer: 'Root Vegetables Co.',
      farmerId: 4,
      customer: 'Sneha Reddy',
      customerId: 7,
      rating: 1,
      title: 'Poor quality vegetables',
      content: 'Received rotten vegetables multiple times. No response to complaints.',
      status: 'flagged',
      moderationStatus: 'rejected',
      helpfulCount: 8,
      reportedCount: 12,
      createdAt: '2024-12-16T13:20:00',
      updatedAt: '2024-12-16T13:20:00',
    },
    {
      id: 5,
      type: 'farmer',
      farmer: 'Dairy Delight',
      farmerId: 5,
      customer: 'Vikram Joshi',
      customerId: 8,
      rating: 4,
      title: 'Reliable dairy supplier',
      content: 'Milk and paneer are always fresh. Good pricing for regular customers.',
      status: 'approved',
      moderationStatus: 'approved',
      helpfulCount: 14,
      reportedCount: 0,
      createdAt: '2024-12-15T07:45:00',
      updatedAt: '2024-12-15T07:45:00',
    },
  ], []);

  const allFeedback = useMemo(() => [
    {
      id: 1,
      customer: 'Priya Sharma',
      customerId: 2,
      category: 'delivery_issue',
      subject: 'Late delivery',
      content: 'My order was delivered 2 days late without any notification. The vegetables were not fresh anymore.',
      priority: 'high',
      status: 'open',
      assignedTo: 'Support Team A',
      createdAt: '2024-12-20T10:00:00',
      updatedAt: '2024-12-20T10:00:00',
    },
    {
      id: 2,
      customer: 'Amit Patel',
      customerId: 4,
      category: 'payment_issue',
      subject: 'Payment deducted but order not placed',
      content: 'Money was deducted from my account but the order shows as failed. Need refund urgently.',
      priority: 'high',
      status: 'in_progress',
      assignedTo: 'Finance Team',
      createdAt: '2024-12-19T14:30:00',
      updatedAt: '2024-12-19T14:30:00',
    },
    {
      id: 3,
      customer: 'Neha Singh',
      customerId: 5,
      category: 'quality_complaint',
      subject: 'Received damaged products',
      content: 'Fruits were crushed and leaking. Packaging was inadequate for transport.',
      priority: 'medium',
      status: 'resolved',
      assignedTo: 'Quality Team',
      createdAt: '2024-12-18T09:15:00',
      updatedAt: '2024-12-18T15:30:00',
    },
    {
      id: 4,
      customer: 'Rahul Kumar',
      customerId: 6,
      category: 'feature_request',
      subject: 'Request for subscription model',
      content: 'Would love to have a weekly subscription for vegetables. Saves time and ensures regular supply.',
      priority: 'low',
      status: 'open',
      assignedTo: 'Product Team',
      createdAt: '2024-12-17T11:00:00',
      updatedAt: '2024-12-17T11:00:00',
    },
    {
      id: 5,
      customer: 'Sneha Reddy',
      customerId: 7,
      category: 'app_bug',
      subject: 'App crashes on checkout',
      content: 'App keeps crashing when I try to proceed to payment. Using latest version on Android.',
      priority: 'high',
      status: 'in_progress',
      assignedTo: 'Tech Team',
      createdAt: '2024-12-16T16:45:00',
      updatedAt: '2024-12-16T16:45:00',
    },
    {
      id: 6,
      customer: 'Vikram Joshi',
      customerId: 8,
      category: 'delivery_issue',
      subject: 'Wrong address delivery',
      content: 'My order was delivered to a different address. Driver did not call to confirm.',
      priority: 'medium',
      status: 'resolved',
      assignedTo: 'Logistics Team',
      createdAt: '2024-12-15T12:00:00',
      updatedAt: '2024-12-15T18:30:00',
    },
  ], []);

  // Filtered data
  const productReviews = useMemo(() => {
    let filtered = [...allProductReviews];
    if (filterValues.status) {
      filtered = filtered.filter(r => r.moderationStatus === filterValues.status);
    }
    if (filterValues.rating) {
      filtered = filtered.filter(r => r.rating === parseInt(filterValues.rating));
    }
    if (filterValues.dateRange.start) {
      filtered = filtered.filter(r => new Date(r.createdAt) >= new Date(filterValues.dateRange.start));
    }
    if (filterValues.dateRange.end) {
      filtered = filtered.filter(r => new Date(r.createdAt) <= new Date(filterValues.dateRange.end));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.product.toLowerCase().includes(q) ||
        r.farmer.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.content.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [allProductReviews, filterValues, searchQuery]);

  const farmerReviews = useMemo(() => {
    let filtered = [...allFarmerReviews];
    if (filterValues.status) {
      filtered = filtered.filter(r => r.moderationStatus === filterValues.status);
    }
    if (filterValues.rating) {
      filtered = filtered.filter(r => r.rating === parseInt(filterValues.rating));
    }
    if (filterValues.dateRange.start) {
      filtered = filtered.filter(r => new Date(r.createdAt) >= new Date(filterValues.dateRange.start));
    }
    if (filterValues.dateRange.end) {
      filtered = filtered.filter(r => new Date(r.createdAt) <= new Date(filterValues.dateRange.end));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.farmer.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.content.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [allFarmerReviews, filterValues, searchQuery]);

  const feedback = useMemo(() => {
    let filtered = [...allFeedback];
    if (filterValues.status) {
      filtered = filtered.filter(f => f.status === filterValues.status);
    }
    if (filterValues.type) {
      filtered = filtered.filter(f => f.category === filterValues.type);
    }
    if (filterValues.dateRange.start) {
      filtered = filtered.filter(f => new Date(f.createdAt) >= new Date(filterValues.dateRange.start));
    }
    if (filterValues.dateRange.end) {
      filtered = filtered.filter(f => new Date(f.createdAt) <= new Date(filterValues.dateRange.end));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(f =>
        f.customer.toLowerCase().includes(q) ||
        f.subject.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [allFeedback, filterValues, searchQuery]);

  // Statistics
  const productStats = useMemo(() => ({
    total: allProductReviews.length,
    approved: allProductReviews.filter(r => r.moderationStatus === 'approved').length,
    pending: allProductReviews.filter(r => r.moderationStatus === 'pending').length,
    rejected: allProductReviews.filter(r => r.moderationStatus === 'rejected').length,
    featured: allProductReviews.filter(r => r.status === 'featured').length,
    flagged: allProductReviews.filter(r => r.status === 'flagged').length,
    avgRating: allProductReviews.reduce((sum, r) => sum + r.rating, 0) / allProductReviews.length || 0,
  }), [allProductReviews]);

  const farmerStats = useMemo(() => ({
    total: allFarmerReviews.length,
    approved: allFarmerReviews.filter(r => r.moderationStatus === 'approved').length,
    rejected: allFarmerReviews.filter(r => r.moderationStatus === 'rejected').length,
    flagged: allFarmerReviews.filter(r => r.status === 'flagged').length,
    avgRating: allFarmerReviews.reduce((sum, r) => sum + r.rating, 0) / allFarmerReviews.length || 0,
  }), [allFarmerReviews]);

  const feedbackStats = useMemo(() => ({
    total: allFeedback.length,
    open: allFeedback.filter(f => f.status === 'open').length,
    inProgress: allFeedback.filter(f => f.status === 'in_progress').length,
    resolved: allFeedback.filter(f => f.status === 'resolved').length,
    highPriority: allFeedback.filter(f => f.priority === 'high').length,
  }), [allFeedback]);

  const currentStats = activeTab === 'product' ? productStats : activeTab === 'farmer' ? farmerStats : feedbackStats;

  // Modal content rendering
  const renderModalContent = () => {
    const { type, row } = modalState;

    if (!row) return null;

    const isFeedback = activeTab === 'feedback';
    const titleMap = {
      view: 'View Details',
      approve: 'Approve Review',
      reject: 'Reject Review',
      feature: 'Feature Review',
      flag: 'Flag Review',
      unflag: 'Unflag Review',
      delete: 'Delete Review',
      assign: 'Assign Feedback',
      startWork: 'Start Work',
      resolve: 'Resolve Feedback',
      close: 'Close Feedback',
    };

    // View Details Modal
    if (type === 'view') {
      const formattedCategory = isFeedback ? formatCategory(row.category) : '';
      const formattedStatus = isFeedback ? formatCategory(row.status) : '';
      const formattedPriority = row.priority ? row.priority.charAt(0).toUpperCase() + row.priority.slice(1) : '';

      return (
        <div className="admin-reviews__modal-body">
          <div className="admin-reviews__detail-section">
            <h4>Basic Information</h4>
            <div className="admin-reviews__detail-grid">
              <div><strong>ID:</strong> {isFeedback ? `FB-${row.id}` : row.id}</div>
              <div><strong>Type:</strong> {isFeedback ? 'Customer Feedback' : activeTab === 'product' ? 'Product Review' : 'Farmer Rating'}</div>
              <div><strong>Customer:</strong> {row.customer} (ID: {row.customerId})</div>
              {!isFeedback && <div><strong>{activeTab === 'product' ? 'Product' : 'Farmer'}:</strong> {activeTab === 'product' ? row.product : row.farmer} (ID: {activeTab === 'product' ? row.productId : row.farmerId})</div>}
              {!isFeedback && <div><strong>Rating:</strong> {row.rating}/5 {row.isVerifiedPurchase && <span className="admin-reviews__verified-badge"><Shield size={10} /> Verified</span>}</div>}
              {isFeedback && <div><strong>Category:</strong> {formattedCategory}</div>}
              {isFeedback && <div><strong>Priority:</strong> <span className={`admin-reviews__priority-badge admin-reviews__priority-badge--${row.priority}`}>{formattedPriority}</span></div>}
              {!isFeedback && <div><strong>Status:</strong> <span className={`admin-reviews__status-badge admin-reviews__status-badge--${row.status} admin-reviews__status-badge--mod-${row.moderationStatus}`}>{row.moderationStatus} {row.status === 'flagged' && '• Flagged'}</span></div>}
              {isFeedback && <div><strong>Status:</strong> <span className={`admin-reviews__status-badge admin-reviews__status-badge--${row.status}`}>{formattedStatus}</span></div>}
              {isFeedback && <div><strong>Assigned To:</strong> {row.assignedTo || 'Unassigned'}</div>}
              <div><strong>Created:</strong> {new Date(row.createdAt).toLocaleString('en-IN')}</div>
              <div><strong>Updated:</strong> {new Date(row.updatedAt).toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div className="admin-reviews__detail-section">
            <h4>{isFeedback ? 'Subject' : 'Title'}</h4>
            <p>{isFeedback ? row.subject : row.title}</p>
          </div>

          <div className="admin-reviews__detail-section">
            <h4>Content</h4>
            <p>{row.content}</p>
          </div>

          {!isFeedback && row.images && row.images.length > 0 && (
            <div className="admin-reviews__detail-section">
              <h4>Images</h4>
              <div className="admin-reviews__review-images">
                {row.images.map((img, i) => (
                  <span key={i} className="admin-reviews__image-tag">📷 {img}</span>
                ))}
              </div>
            </div>
          )}

          {!isFeedback && row.farmerResponse && (
            <div className="admin-reviews__detail-section">
              <h4>Farmer Response</h4>
              <div className="admin-reviews__farmer-response">
                <p>{row.farmerResponse.content}</p>
                <small>Responded: {new Date(row.farmerResponse.createdAt).toLocaleString('en-IN')}</small>
              </div>
            </div>
          )}

          {!isFeedback && (
            <div className="admin-reviews__detail-section">
              <h4>Engagement</h4>
              <div className="admin-reviews__engagement">
                <span className="admin-reviews__engage-item"><ThumbsUp size={14} /> Helpful: {row.helpfulCount}</span>
                <span className="admin-reviews__engage-item"><Flag size={14} /> Reports: {row.reportedCount}</span>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Action Modals with Forms
    return (
      <div className="admin-reviews__modal-body">
        <div className="admin-reviews__modal-info">
          <p><strong>{isFeedback ? 'Subject' : 'Title'}:</strong> {isFeedback ? row.subject : row.title}</p>
          <p><strong>Customer:</strong> {row.customer}</p>
          {!isFeedback && <p><strong>Rating:</strong> {row.rating}/5</p>}
          <p><strong>Current Status:</strong> {isFeedback ? row.status : row.moderationStatus}</p>
        </div>

        {type === 'reject' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="reject-reason">Reason for Rejection <span className="required">*</span></label>
            <textarea
              id="reject-reason"
              rows={4}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Enter reason for rejecting this review..."
              required
            />
            <ErrorMessage error={formErrors.reason} />
          </div>
        )}

        {type === 'feature' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="feature-reason">Reason for Featuring <span className="required">*</span></label>
            <textarea
              id="feature-reason"
              rows={3}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Why should this review be featured?"
              required
            />
            <ErrorMessage error={formErrors.reason} />
          </div>
        )}

        {type === 'flag' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="flag-reason">Reason for Flagging <span className="required">*</span></label>
            <textarea
              id="flag-reason"
              rows={3}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Enter reason for flagging this review..."
              required
            />
            <ErrorMessage error={formErrors.reason} />
          </div>
        )}

        {type === 'delete' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="delete-reason">Reason for Deletion <span className="required">*</span></label>
            <textarea
              id="delete-reason"
              rows={3}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Enter reason for deleting this review..."
              required
            />
            <ErrorMessage error={formErrors.reason} />
          </div>
        )}

        {isFeedback && type === 'assign' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="assign-to">Assign To <span className="required">*</span></label>
            <select
              id="assign-to"
              value={formData.assignee}
              onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
              required
            >
              <option value="">Select team member</option>
              <option value="Support Team A">Support Team A</option>
              <option value="Support Team B">Support Team B</option>
              <option value="Finance Team">Finance Team</option>
              <option value="Quality Team">Quality Team</option>
              <option value="Logistics Team">Logistics Team</option>
              <option value="Product Team">Product Team</option>
              <option value="Tech Team">Tech Team</option>
            </select>
            <ErrorMessage error={formErrors.assignee} />
          </div>
        )}

        {isFeedback && type === 'startWork' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="startwork-assignee">Assign To <span className="required">*</span></label>
            <select
              id="startwork-assignee"
              value={formData.assignee}
              onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
              required
            >
              <option value="">Select team member</option>
              <option value="Support Team A">Support Team A</option>
              <option value="Support Team B">Support Team B</option>
              <option value="Finance Team">Finance Team</option>
              <option value="Quality Team">Quality Team</option>
              <option value="Logistics Team">Logistics Team</option>
              <option value="Product Team">Product Team</option>
              <option value="Tech Team">Tech Team</option>
            </select>
            <ErrorMessage error={formErrors.assignee} />
          </div>
        )}

        {isFeedback && type === 'resolve' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="resolve-resolution">Resolution Summary <span className="required">*</span></label>
            <textarea
              id="resolve-resolution"
              rows={4}
              value={formData.resolution}
              onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              placeholder="Describe how this issue was resolved..."
              required
            />
            <ErrorMessage error={formErrors.resolution} />
          </div>
        )}

        {isFeedback && type === 'close' && (
          <div className="admin-reviews__form-group">
            <label htmlFor="close-resolution">Closing Summary <span className="required">*</span></label>
            <textarea
              id="close-resolution"
              rows={4}
              value={formData.resolution}
              onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              placeholder="Enter closing remarks..."
              required
            />
            <ErrorMessage error={formErrors.resolution} />
          </div>
        )}
      </div>
    );
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    const { type } = modalState;
    const newErrors = {};

    if (['reject', 'feature', 'flag', 'delete'].includes(type)) {
      if (!formData.reason.trim()) {
        newErrors.reason = 'Reason is required';
      }
    }

    if (type === 'assign' || type === 'startWork') {
      if (!formData.assignee) {
        newErrors.assignee = 'Assignee is required';
      }
    }

    if (type === 'resolve' || type === 'close') {
      if (!formData.resolution.trim()) {
        newErrors.resolution = 'Resolution is required';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      return;
    }

    // Perform action
    setFormErrors({});
    setFormData({ reason: '', assignee: '', resolution: '' });
    closeModal();
  };

  const openModal = (type, row) => {
    setFormData({ reason: '', assignee: '', resolution: '' });
    setFormErrors({});
    setModalState({ isOpen: true, type, row });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, type: null, row: null });
    setFormData({ reason: '', assignee: '', resolution: '' });
    setFormErrors({});
  };

  const handleRowClick = (row) => {
    openModal('view', row);
  };

  const handleBulkAction = (action) => {
    if (selectedRows.length === 0) return;
    // Bulk action logic here
    console.log('Bulk action:', action, 'on rows:', selectedRows);
    setSelectedRows([]);
  };

  const currentData = activeTab === 'product' ? productReviews : activeTab === 'farmer' ? farmerReviews : feedback;

  // Table columns
  const productColumns = [
    { key: 'id', header: 'ID', width: 60 },
    { key: 'product', header: 'Product', render: (row) => (
      <div className="admin-reviews__product-cell">
        <strong>{row.product}</strong>
        <span className="admin-reviews__farmer">by {row.farmer}</span>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (row) => (
      <div className="admin-reviews__customer-cell">
        <strong>{row.customer}</strong>
        <span>ID: {row.customerId}</span>
      </div>
    ) },
    { key: 'rating', header: 'Rating', render: (row) => (
      <div className="admin-reviews__rating">
        {[...Array(5)].map((_, i) => (
          <Star key={i} size={16} fill={i < row.rating ? 'currentColor' : 'none'} className={i < row.rating ? 'admin-reviews__star-filled' : ''} />
        ))}
        <span className="admin-reviews__rating-value">{row.rating}/5</span>
      </div>
    ) },
    { key: 'title', header: 'Title' },
    { key: 'status', header: 'Status', render: (row) => (
      <span className={`admin-reviews__status-badge admin-reviews__status-badge--${row.status} admin-reviews__status-badge--mod-${row.moderationStatus}`}>
        {row.moderationStatus} {row.status === 'flagged' && '• Flagged'}
      </span>
    ) },
    { key: 'verified', header: 'Verified', render: (row) => row.isVerifiedPurchase ? (
      <span className="admin-reviews__verified-badge"><Shield size={14} /> Verified Purchase</span>
    ) : (
      <span className="admin-reviews__not-verified">Not Verified</span>
    ) },
    { key: 'date', header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString('en-IN') },
    { key: 'actions', header: 'Actions', width: 180, render: (row) => (
      <div className="admin-reviews__actions">
        <div className="admin-reviews__dropdown">
          <button className="admin-reviews__action-btn admin-reviews__action-btn--dropdown" onClick={(e) => {
            e.stopPropagation();
            setDropdownOpen(dropdownOpen === row.id ? null : row.id);
          }}>
            <MoreVertical size={18} />
          </button>
          {dropdownOpen === row.id && (
            <div className="admin-reviews__dropdown-menu">
              <button onClick={() => { openModal('view', row); setDropdownOpen(null); }}>
                <Eye size={16} /> View Details
              </button>
              {row.moderationStatus === 'pending' && (
                <>
                  <button onClick={() => { openModal('approve', row); setDropdownOpen(null); }}>
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button onClick={() => { openModal('reject', row); setDropdownOpen(null); }}>
                    <XCircle size={16} /> Reject
                  </button>
                </>
              )}
              {row.moderationStatus === 'approved' && row.status !== 'featured' && (
                <button onClick={() => { openModal('feature', row); setDropdownOpen(null); }}>
                  <Award size={16} /> Feature
                </button>
              )}
              {row.status !== 'flagged' && (
                <button onClick={() => { openModal('flag', row); setDropdownOpen(null); }}>
                  <Flag size={16} /> Flag
                </button>
              )}
              {row.status === 'flagged' && (
                <button onClick={() => { openModal('unflag', row); setDropdownOpen(null); }}>
                  <Flag size={16} /> Unflag
                </button>
              )}
              <hr />
              <button className="admin-reviews__dropdown-item--danger" onClick={() => { openModal('delete', row); setDropdownOpen(null); }}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    ) },
  ];

  const farmerColumns = [
    { key: 'id', header: 'ID', width: 60 },
    { key: 'farmer', header: 'Farmer', render: (row) => (
      <div className="admin-reviews__farmer-cell">
        <strong>{row.farmer}</strong>
      </div>
    ) },
    { key: 'customer', header: 'Customer', render: (row) => (
      <div className="admin-reviews__customer-cell">
        <strong>{row.customer}</strong>
        <span>ID: {row.customerId}</span>
      </div>
    ) },
    { key: 'rating', header: 'Rating', render: (row) => (
      <div className="admin-reviews__rating">
        {[...Array(5)].map((_, i) => (
          <Star key={i} size={16} fill={i < row.rating ? 'currentColor' : 'none'} className={i < row.rating ? 'admin-reviews__star-filled' : ''} />
        ))}
        <span className="admin-reviews__rating-value">{row.rating}/5</span>
      </div>
    ) },
    { key: 'title', header: 'Title' },
    { key: 'status', header: 'Status', render: (row) => (
      <span className={`admin-reviews__status-badge admin-reviews__status-badge--${row.status} admin-reviews__status-badge--mod-${row.moderationStatus}`}>
        {row.moderationStatus} {row.status === 'flagged' && '• Flagged'}
      </span>
    ) },
    { key: 'date', header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString('en-IN') },
    { key: 'actions', header: 'Actions', width: 180, render: (row) => (
      <div className="admin-reviews__actions">
        <div className="admin-reviews__dropdown">
          <button className="admin-reviews__action-btn admin-reviews__action-btn--dropdown" onClick={(e) => {
            e.stopPropagation();
            setDropdownOpen(dropdownOpen === row.id ? null : row.id);
          }}>
            <MoreVertical size={18} />
          </button>
          {dropdownOpen === row.id && (
            <div className="admin-reviews__dropdown-menu">
              <button onClick={() => { openModal('view', row); setDropdownOpen(null); }}>
                <Eye size={16} /> View Details
              </button>
              {row.moderationStatus === 'pending' && (
                <>
                  <button onClick={() => { openModal('approve', row); setDropdownOpen(null); }}>
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button onClick={() => { openModal('reject', row); setDropdownOpen(null); }}>
                    <XCircle size={16} /> Reject
                  </button>
                </>
              )}
              {row.moderationStatus === 'approved' && row.status !== 'featured' && (
                <button onClick={() => { openModal('feature', row); setDropdownOpen(null); }}>
                  <Award size={16} /> Feature
                </button>
              )}
              {row.status !== 'flagged' && (
                <button onClick={() => { openModal('flag', row); setDropdownOpen(null); }}>
                  <Flag size={16} /> Flag
                </button>
              )}
              {row.status === 'flagged' && (
                <button onClick={() => { openModal('unflag', row); setDropdownOpen(null); }}>
                  <Flag size={16} /> Unflag
                </button>
              )}
              <hr />
              <button className="admin-reviews__dropdown-item--danger" onClick={() => { openModal('delete', row); setDropdownOpen(null); }}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    ) },
  ];

  const feedbackColumns = [
    { key: 'id', header: 'ID', width: 60 },
    { key: 'category', header: 'Category', render: (row) => (
      <span className="admin-reviews__category-badge">{formatCategory(row.category)}</span>
    ) },
    { key: 'subject', header: 'Subject' },
    { key: 'customer', header: 'Customer', render: (row) => (
      <div className="admin-reviews__customer-cell">
        <strong>{row.customer}</strong>
        <span>ID: {row.customerId}</span>
      </div>
    ) },
    { key: 'priority', header: 'Priority', render: (row) => (
      <span className={`admin-reviews__priority-badge admin-reviews__priority-badge--${row.priority}`}>
        {row.priority.charAt(0).toUpperCase() + row.priority.slice(1)}
      </span>
    ) },
    { key: 'status', header: 'Status', render: (row) => (
      <span className={`admin-reviews__status-badge admin-reviews__status-badge--${row.status}`}>
        {formatCategory(row.status)}
      </span>
    ) },
    { key: 'assignedTo', header: 'Assigned To', render: (row) => row.assignedTo || 'Unassigned' },
    { key: 'date', header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString('en-IN') },
    { key: 'actions', header: 'Actions', width: 180, render: (row) => (
      <div className="admin-reviews__actions">
        <div className="admin-reviews__dropdown">
          <button className="admin-reviews__action-btn admin-reviews__action-btn--dropdown" onClick={(e) => {
            e.stopPropagation();
            setDropdownOpen(dropdownOpen === row.id ? null : row.id);
          }}>
            <MoreVertical size={18} />
          </button>
          {dropdownOpen === row.id && (
            <div className="admin-reviews__dropdown-menu">
              <button onClick={() => { openModal('view', row); setDropdownOpen(null); }}>
                <Eye size={16} /> View Details
              </button>
              {row.status === 'open' && (
                <>
                  <button onClick={() => { openModal('assign', row); setDropdownOpen(null); }}>
                    <User size={16} /> Assign
                  </button>
                  <button onClick={() => { openModal('startWork', row); setDropdownOpen(null); }}>
                    <Clock size={16} /> Start Work
                  </button>
                </>
              )}
              {row.status === 'in_progress' && (
                <button onClick={() => { openModal('resolve', row); setDropdownOpen(null); }}>
                  <CheckCircle size={16} /> Resolve
                </button>
              )}
              {row.status === 'resolved' && (
                <button onClick={() => { openModal('close', row); setDropdownOpen(null); }}>
                  <XCircle size={16} /> Close
                </button>
              )}
              <hr />
              <button className="admin-reviews__dropdown-item--danger" onClick={() => { openModal('delete', row); setDropdownOpen(null); }}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    ) },
  ];

  const columns = activeTab === 'product' ? productColumns : activeTab === 'farmer' ? farmerColumns : feedbackColumns;

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleFilterChange = (key, value) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
  };

  const handleFilterSubmit = (values) => {
    setFilters(values);
  };

  const handleFilterClear = () => {
    setFilterValues({ type: '', status: '', rating: '', dateRange: { start: '', end: '' } });
    setFilters({});
  };

  const tabConfig = [
    { key: 'product', label: 'Product Reviews', count: allProductReviews.length },
    { key: 'farmer', label: 'Farmer Ratings', count: allFarmerReviews.length },
    { key: 'feedback', label: 'Customer Feedback', count: allFeedback.length },
  ];

  return (
    <div className="admin-reviews">
      <div className="admin-reviews__header">
        <div>
          <h1 className="admin-reviews__title">Reviews & Feedback</h1>
          <p className="admin-reviews__subtitle">Manage product reviews, farmer ratings, and customer feedback</p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="admin-reviews__stats-bar">
        <div className="admin-reviews__stat-item admin-reviews__stat-item--total">
          <span className="admin-reviews__stat-value">{currentStats.total}</span>
          <span className="admin-reviews__stat-label">Total</span>
        </div>
        {activeTab !== 'feedback' && (
          <>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--approved">
              <span className="admin-reviews__stat-value">{currentStats.approved}</span>
              <span className="admin-reviews__stat-label">Approved</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--pending">
              <span className="admin-reviews__stat-value">{currentStats.pending}</span>
              <span className="admin-reviews__stat-label">Pending</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--rejected">
              <span className="admin-reviews__stat-value">{currentStats.rejected}</span>
              <span className="admin-reviews__stat-label">Rejected</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--flagged">
              <span className="admin-reviews__stat-value">{currentStats.flagged}</span>
              <span className="admin-reviews__stat-label">Flagged</span>
            </div>
            {activeTab === 'product' && (
              <div className="admin-reviews__stat-item admin-reviews__stat-item--featured">
                <span className="admin-reviews__stat-value">{currentStats.featured}</span>
                <span className="admin-reviews__stat-label">Featured</span>
              </div>
            )}
            <div className="admin-reviews__stat-item admin-reviews__stat-item--rating">
              <span className="admin-reviews__stat-value">{currentStats.avgRating?.toFixed(1) || 0}</span>
              <span className="admin-reviews__stat-label">Avg Rating</span>
            </div>
          </>
        )}
        {activeTab === 'feedback' && (
          <>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--open">
              <span className="admin-reviews__stat-value">{currentStats.open}</span>
              <span className="admin-reviews__stat-label">Open</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--in-progress">
              <span className="admin-reviews__stat-value">{currentStats.inProgress}</span>
              <span className="admin-reviews__stat-label">In Progress</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--resolved">
              <span className="admin-reviews__stat-value">{currentStats.resolved}</span>
              <span className="admin-reviews__stat-label">Resolved</span>
            </div>
            <div className="admin-reviews__stat-item admin-reviews__stat-item--high-priority">
              <span className="admin-reviews__stat-value">{currentStats.highPriority}</span>
              <span className="admin-reviews__stat-label">High Priority</span>
            </div>
          </>
        )}
      </div>

      {/* Toolbar */}
      <div className="admin-reviews__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder={activeTab === 'feedback' ? 'Search feedback by customer, subject, content...' : 'Search reviews by product, farmer, customer...'}
        />
        <AdminFilters
          filters={filterValues}
          onChange={handleFilterChange}
          onSubmit={handleFilterSubmit}
          onClear={handleFilterClear}
          config={activeTab === 'feedback' ? [
            { key: 'type', label: 'Category', type: 'select', options: [
              { value: '', label: 'All Categories' },
              { value: 'delivery_issue', label: 'Delivery Issue' },
              { value: 'payment_issue', label: 'Payment Issue' },
              { value: 'quality_complaint', label: 'Quality Complaint' },
              { value: 'feature_request', label: 'Feature Request' },
              { value: 'app_bug', label: 'App Bug' },
            ]},
            { key: 'status', label: 'Status', type: 'select', options: [
              { value: '', label: 'All Statuses' },
              { value: 'open', label: 'Open' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
            ]},
            { key: 'dateRange', label: 'Date Range', type: 'dateRange' },
          ] : [
            { key: 'status', label: 'Moderation Status', type: 'select', options: [
              { value: '', label: 'All Statuses' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]},
            { key: 'rating', label: 'Rating', type: 'select', options: [
              { value: '', label: 'All Ratings' },
              { value: '1', label: '1 Star' },
              { value: '2', label: '2 Stars' },
              { value: '3', label: '3 Stars' },
              { value: '4', label: '4 Stars' },
              { value: '5', label: '5 Stars' },
            ]},
            { key: 'dateRange', label: 'Date Range', type: 'dateRange' },
          ]}
        />
      </div>

      {/* Tabs */}
      <div className="admin-reviews__tabs">
        {tabConfig.map((tab) => (
          <button
            key={tab.key}
            className={`admin-reviews__tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span className="admin-reviews__tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <AdminTable
        data={currentData}
        columns={columns}
        selectedRows={selectedRows}
        onSelectRows={setSelectedRows}
        onRowClick={handleRowClick}
        bulkActions={selectedRows.length > 0 ? [
          { label: 'Approve', onClick: () => handleBulkAction('approve'), variant: 'primary' },
          { label: 'Reject', onClick: () => handleBulkAction('reject'), variant: 'secondary' },
          { label: 'Flag', onClick: () => handleBulkAction('flag'), variant: 'warning' },
          { label: 'Delete', onClick: () => handleBulkAction('delete'), variant: 'danger' },
        ] : null}
        emptyMessage={activeTab === 'feedback' ? 'No feedback found' : 'No reviews found'}
        loading={false}
      />

      {/* Modal */}
      {modalState.isOpen && (
        <div className="admin-reviews__modal-overlay" onClick={closeModal}>
          <div className="admin-reviews__modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-reviews__modal-header">
              <h3>{titleMap[modalState.type] || 'Details'}</h3>
              <button className="admin-reviews__modal-close" onClick={closeModal}>
                <XCircle size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              {renderModalContent()}
              {(modalState.type !== 'view') && (
                <div className="admin-reviews__modal-footer">
                  <button type="button" className="admin-reviews__btn admin-reviews__btn--secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="admin-reviews__btn admin-reviews__btn--primary">
                    {modalState.type === 'approve' ? 'Approve' :
                     modalState.type === 'reject' ? 'Reject' :
                     modalState.type === 'feature' ? 'Feature' :
                     modalState.type === 'flag' ? 'Flag' :
                     modalState.type === 'unflag' ? 'Unflag' :
                     modalState.type === 'delete' ? 'Delete' :
                     modalState.type === 'assign' ? 'Assign' :
                     modalState.type === 'startWork' ? 'Start Work' :
                     modalState.type === 'resolve' ? 'Resolve' :
                     modalState.type === 'close' ? 'Close' : 'Save'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminReviews;