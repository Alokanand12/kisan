import enCommon from '../locales/en/common';
import enHome from '../locales/en/home';
import enAuth from '../locales/en/auth';
import enMarketplace from '../locales/en/marketplace';
import enMajor from '../locales/en/major';
import enReview from '../locales/en/review';
import hiCommon from '../locales/hi/common';
import hiHome from '../locales/hi/home';
import hiAuth from '../locales/hi/auth';
import hiMarketplace from '../locales/hi/marketplace';
import hiMajor from '../locales/hi/major';
import hiReview from '../locales/hi/review';

export const translations = {
  en: { common: enCommon, home: enHome, auth: enAuth, marketplace: enMarketplace, major: enMajor, review: enReview },
  hi: { common: hiCommon, home: hiHome, auth: hiAuth, marketplace: hiMarketplace, major: hiMajor, review: hiReview },
};

export function getTranslationBundle(code) {
  return translations[code] || {};
}
