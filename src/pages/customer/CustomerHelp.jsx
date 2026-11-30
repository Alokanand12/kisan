import { Link } from 'react-router-dom';
import { HelpCircle, Mail, MessageCircle, PackageSearch } from 'lucide-react';

export default function CustomerHelp() {
  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading"><div><span className="ks-cd-eyebrow">CUSTOMER CARE</span><h1>Help & support</h1><p>Guidance for this frontend-only KisanSetu demo.</p></div></div>
      <section className="ks-cd-help-grid">
        <article className="ks-cd-panel"><span className="ks-cd-stat-icon ks-cd-stat-icon--green"><PackageSearch size={20} /></span><h2>Orders & delivery</h2><p>Review your order status and any local shipment progress. Tracking in this demo is simulated and does not connect to a carrier.</p><Link className="ks-cd-text-link" to="/customer-dashboard/track">Track an order</Link></article>
        <article className="ks-cd-panel"><span className="ks-cd-stat-icon ks-cd-stat-icon--blue"><MessageCircle size={20} /></span><h2>Account & saved data</h2><p>Your wishlist, saved addresses, and notifications are stored in this browser and scoped to the signed-in demo customer.</p><Link className="ks-cd-text-link" to="/customer-dashboard/settings">Review settings</Link></article>
        <article className="ks-cd-panel"><span className="ks-cd-stat-icon ks-cd-stat-icon--amber"><Mail size={20} /></span><h2>Contact</h2><p>No support service is connected in this frontend demo. Use the local profile and order screens to review or update your saved information.</p><Link className="ks-cd-text-link" to="/customer-dashboard/profile">Open your profile</Link></article>
      </section>
      <section className="ks-cd-panel ks-cd-help-faq">
        <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">QUICK ANSWERS</span><h2>Common questions</h2></div><HelpCircle size={19} /></div>
        <details><summary>Why don’t I see older sample orders?</summary><p>Order history only includes records whose customer ID or email matches the currently signed-in account. Unowned sample data is not displayed across accounts.</p></details>
        <details><summary>Does tracking show a live delivery location?</summary><p>No. It uses a matching local shipment record when one exists, otherwise it maps the shared order status to a demo timeline. No live logistics API is connected.</p></details>
        <details><summary>Can I download an invoice?</summary><p>Open order details and choose Print / Save PDF. This uses the browser print dialog and creates a local demo invoice, not a tax invoice.</p></details>
      </section>
    </div>
  );
}
