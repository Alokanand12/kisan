import { LANGUAGES } from './languageConfig';

export const TRANSLATION_STATUS = Object.fromEntries(
  LANGUAGES.map((language) => [
    language.code,
    {
      status: language.status,
      label: language.status === 'complete' ? 'Fully translated' : 'Fallback to English',
    },
  ])
);
