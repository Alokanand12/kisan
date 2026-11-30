export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr', status: 'complete' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr', status: 'complete' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', direction: 'ltr', status: 'fallback' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', direction: 'ltr', status: 'fallback' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', direction: 'ltr', status: 'fallback' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', direction: 'ltr', status: 'fallback' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', direction: 'rtl', status: 'fallback' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', direction: 'ltr', status: 'fallback' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', direction: 'ltr', status: 'fallback' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', direction: 'ltr', status: 'fallback' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', direction: 'ltr', status: 'fallback' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', direction: 'ltr', status: 'fallback' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', direction: 'ltr', status: 'fallback' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', direction: 'ltr', status: 'fallback' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', direction: 'ltr', status: 'fallback' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर', direction: 'ltr', status: 'fallback' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', direction: 'ltr', status: 'fallback' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', direction: 'ltr', status: 'fallback' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', direction: 'ltr', status: 'fallback' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', direction: 'ltr', status: 'fallback' },
  { code: 'mni', name: 'Manipuri (Meitei)', nativeName: 'মৈতৈলোন্', direction: 'ltr', status: 'fallback' },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', direction: 'ltr', status: 'fallback' },
];

export const DEFAULT_LANGUAGE = 'en';
export function getLanguageConfig(code) {
  return LANGUAGES.find((language) => language.code === code) || LANGUAGES[0];
}
