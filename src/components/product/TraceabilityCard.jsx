import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, QrCode } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getTraceabilityId, getTraceabilityUrl } from '../../utils/traceability';
import './TraceabilityCard.css';

export default function TraceabilityCard({ product }) {
  const { t } = useLanguage();
  const [message, setMessage] = useState('');
  const traceId = getTraceabilityId(product.id);
  const traceUrl = getTraceabilityUrl(product.id);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(traceUrl);
      setMessage(t('special.linkCopied'));
    } catch {
      setMessage(t('special.copyUnavailable'));
    }
  };

  return (
    <section className="ks-trace-card" aria-labelledby="ks-trace-card-title">
      <div className="ks-trace-card__copy">
        <span className="ks-special__eyebrow">{t('special.sampleOnly')}</span>
        <h2 id="ks-trace-card-title"><QrCode size={20} />{t('special.traceTitle')}</h2>
        <div className="ks-trace-card__id-row">
          <span className="ks-trace-card__id-label">{t('special.traceId')}:</span>
          <strong className="ks-trace-card__id-value">{traceId}</strong>
        </div>
        <p className="ks-trace-card__note">{t('special.scanQr')}</p>
        <div className="ks-trace-card__actions">
          <Link to={`/traceability/${traceId}`} className="ks-trace-card__link">{t('special.openTrace')}</Link>
          <button type="button" className="ks-trace-card__copy-btn" onClick={copyLink}><Copy size={15} />{t('special.copyLink')}</button>
        </div>
        {message && <small className="ks-trace-card__message" role="status">{message}</small>}
      </div>
      <div className="ks-trace-card__qr">
        <QRCodeSVG value={traceUrl} size={164} level="M" marginSize={3} bgColor="#ffffff" fgColor="#102d1f" title={`${t('special.traceId')} ${traceId}`} />
        <small>{traceId}</small>
      </div>
    </section>
  );
}
