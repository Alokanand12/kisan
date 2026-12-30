import enCommon from '../locales/en/common';
import enHome from '../locales/en/home';
import enAuth from '../locales/en/auth';
import enMarketplace from '../locales/en/marketplace';
import enMajor from '../locales/en/major';
import enReview from '../locales/en/review';
import enSpecial from '../locales/en/special';
import hiCommon from '../locales/hi/common';
import hiHome from '../locales/hi/home';
import hiAuth from '../locales/hi/auth';
import hiMarketplace from '../locales/hi/marketplace';
import hiMajor from '../locales/hi/major';
import hiReview from '../locales/hi/review';
import hiSpecial from '../locales/hi/special';
import enPages from '../locales/en/pages';
import hiPages from '../locales/hi/pages';

export const translations = {
  en: { common: enCommon, home: enHome, auth: enAuth, register: enAuth, marketplace: enMarketplace, major: enMajor, review: enReview, special: enSpecial, pages: enPages },
  hi: { common: hiCommon, home: hiHome, auth: hiAuth, register: hiAuth, marketplace: hiMarketplace, major: hiMajor, review: hiReview, special: hiSpecial, pages: hiPages },
};

export function getTranslationBundle(code) {
  return translations[code] || {};
}
