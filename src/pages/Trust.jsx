import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  DEMO_SUPPORT_EMAIL,
  DEMO_SUPPORT_HELPLINE,
  DEMO_SUPPORT_WHATSAPP,
  PLATFORM_FEE_PERCENT,
} from '../constants/platformFees';
import './Trust.css';

export default function Trust() {
  const { t } = useLanguage();
  const promises = [
    {
      icon: Clock,
      title: t('pages.trust.promisePayment'),
      description: t('pages.trust.promisePaymentDescription').replace('{sla}', t('pages.trust.paymentSla')),
    },
    {
      icon: ShieldCheck,
      title: t('pages.trust.promiseFees'),
      description: t('pages.trust.promiseFeesDescription').replace('{fee}', String(PLATFORM_FEE_PERCENT)),
    },
    {
      icon: Scale,
      title: t('pages.trust.promisePrice'),
      description: t('pages.trust.promisePriceDescription'),
    },
    {
      icon: Headphones,
      title: t('pages.trust.promiseDispute'),
      description: t('pages.trust.promiseDisputeDescription'),
    },
    {
      icon: Lock,
      title: t('pages.trust.promisePrivacy'),
      description: t('pages.trust.promisePrivacyDescription'),
    },
  ];
  return (
    <div className="ks-trust-page">
      <div className="container">
        <header className="ks-trust-hero">
          <span className="ks-trust-eyebrow">
            <Sprout size={15} aria-hidden="true" /> {t('pages.trust.eyebrow')}
          </span>
          <h1>{t('pages.trust.title')}</h1>
          <p>
            {t('pages.trust.intro')}
          </p>
        </header>

        <section className="ks-trust-grid" aria-label={t('pages.trust.promisesAria')}>
          {promises.map(({ icon: Icon, title, description }) => (
            <article className="ks-trust-card" key={title}>
              <div className="ks-trust-card__icon" aria-hidden="true">
                <Icon size={22} />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
              <span className="ks-trust-card__check">
                <CheckCircle2 size={14} aria-hidden="true" /> {t('pages.trust.commitment')}
              </span>
            </article>
          ))}
        </section>

        <section className="ks-trust-support" aria-label={t('pages.trust.supportAria')}>
          <div>
            <h2>{t('pages.trust.help')}</h2>
            <p>{t('pages.trust.helpText')}</p>
          </div>
          <div className="ks-trust-support__channels">
            <span><Phone size={16} aria-hidden="true" /> {DEMO_SUPPORT_HELPLINE}</span>
            <span><MessageCircle size={16} aria-hidden="true" /> {DEMO_SUPPORT_WHATSAPP}</span>
            <span>{t('pages.trust.emailLabel')}: {DEMO_SUPPORT_EMAIL}</span>
          </div>
          <Link to="/register?role=farmer" className="ks-trust-cta">
            {t('pages.trust.join')}
          </Link>
        </section>
      </div>
    </div>
  );
}
