import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Sprout } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSelector from '../common/LanguageSelector';
import './Footer.css';

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="ks-footer">
      <div className="container">
        <div className="ks-footer__grid">
          <div>
            <Link to="/" className="ks-footer__brand">
              <span className="ks-footer__brand-icon" aria-hidden="true">
                <Sprout size={18} />
              </span>
              <span>KisanSetu</span>
            </Link>
            <p className="ks-footer__creator">
              {t('common.createdBy')}{' '}
              <strong className="ks-footer__creator-name">
                {t('common.creatorName')}
              </strong>
            </p>
            <p className="ks-footer__desc">
              {t('common.footerDescription')}
            </p>
            <div className="ks-footer__contact">
              <a className="ks-footer__contact-item" href="mailto:13vbhoomi@gmail.com">
                <Mail size={14} aria-hidden="true" />
                <span>13vbhoomi@gmail.com</span>
              </a>
              <span className="ks-footer__contact-item">
                <Phone size={14} aria-hidden="true" />
                +91 1800-000-0000 (Demo)
              </span>
              <span className="ks-footer__contact-item">
                <MapPin size={14} aria-hidden="true" />
                Bhopal, Madhya Pradesh, India
              </span>
            </div>
          </div>

          <div>
            <h4 className="ks-footer__heading">{t('common.quickLinks')}</h4>
            <ul className="ks-footer__list">
              <li><Link to="/" className="ks-footer__link">{t('common.home')}</Link></li>
              <li><Link to="/marketplace" className="ks-footer__link">{t('common.marketplace')}</Link></li>
              <li><Link to="/why-kisansetu" className="ks-footer__link">Why KisanSetu</Link></li>
              <li><Link to="/#why-kisansetu" className="ks-footer__link">{t('common.aboutUs')}</Link></li>
              <li><Link to="/login" className="ks-footer__link">{t('common.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="ks-footer__heading">{t('common.farmerResources')}</h4>
            <ul className="ks-footer__list">
              <li><Link to="/register?role=farmer" className="ks-footer__link">{t('common.joinAsFarmer')}</Link></li>
              <li><Link to="/register?role=bulk" className="ks-footer__link">{t('common.bulkBuyers')}</Link></li>
              <li><Link to="/trust" className="ks-footer__link">Farmer Trust &amp; Promises</Link></li>
              <li><Link to="/#ai-insights" className="ks-footer__link">{t('common.aiInsights')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="ks-footer__heading">{t('common.customerSupport')}</h4>
            <ul className="ks-footer__list">
              <li><Link to="/marketplace" className="ks-footer__link">{t('common.browseProduce')}</Link></li>
              <li><Link to="/register" className="ks-footer__link">{t('common.createAccount')}</Link></li>
              <li><Link to="/#how-it-works" className="ks-footer__link">{t('common.howItWorks')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="ks-footer__bottom">
          <span>&copy; {new Date().getFullYear()} KisanSetu. {t('common.demonstration')}</span>

          <div className="ks-footer__lang">
            <LanguageSelector />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
