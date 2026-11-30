import { Link } from 'react-router-dom';
import { MessageSquareText, Package, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useReviews } from '../../context/ReviewContext';
import useCustomerOrders from '../../hooks/useCustomerOrders';

const dateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function CustomerReviews() {
  const { user } = useAuth();
  const { reviews } = useReviews();
  const orders = useCustomerOrders();
  const ownReviews = reviews.filter((review) => {
    if (user?.id != null && review.userId != null) return String(review.userId) === String(user.id);
    return Boolean(user?.email && review.userEmail && user.email.toLowerCase() === review.userEmail.toLowerCase());
  });
  const purchasedProducts = [...new Map(
    orders.flatMap((order) => order.items.map((item) => [String(item.id), item])),
  ).values()];

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading"><div><span className="ks-cd-eyebrow">YOUR FEEDBACK</span><h1>My reviews</h1><p>See reviews you submitted and open a purchased product to rate it.</p></div></div>
      <section className="ks-cd-panel">
        <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">SUBMITTED BY YOU</span><h2>Customer reviews</h2></div></div>
        {ownReviews.length ? (
          <div className="ks-cd-review-list">
            {ownReviews.map((review) => (
              <article className="ks-cd-review-card" key={review.id}>
                <div className="ks-cd-review-card__heading"><strong>{review.productName || 'Product review'}</strong><span>{dateLabel(review.createdAt)}</span></div>
                <div className="ks-cd-review-stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={15} fill={index < Number(review.rating) ? 'currentColor' : 'none'} />)}</div>
                <p>{review.comment || review.review || 'No written comment.'}</p>
                {review.productId && <Link to={`/product/${encodeURIComponent(review.productId)}`}>View product</Link>}
              </article>
            ))}
          </div>
        ) : (
          <div className="ks-cd-empty-inline"><MessageSquareText size={22} /> You haven’t submitted a review from this account yet.</div>
        )}
      </section>
      <section className="ks-cd-panel">
        <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">PAST PURCHASES</span><h2>Products you can review</h2></div></div>
        {purchasedProducts.length ? (
          <div className="ks-cd-review-purchases">
            {purchasedProducts.map((product) => <div key={product.id || product.name}><span className="ks-cd-order-thumb"><Package size={17} /></span><span><strong>{product.name}</strong><small>{product.farmerName || 'KisanSetu farmer'}</small></span>{product.id && <Link to={`/product/${encodeURIComponent(product.id)}`}><Star size={15} /> Rate product</Link>}</div>)}
          </div>
        ) : <div className="ks-cd-empty-inline"><Package size={21} /> Purchase a product to see it here.</div>}
        <p className="ks-cd-footnote">Reviews are shown only when their locally stored user ID matches your signed-in account. No verified-purchase labels are applied.</p>
      </section>
    </div>
  );
}
