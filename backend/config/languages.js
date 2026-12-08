// flag : code pays ISO 3166 (drapeau SVG via https://flagcdn.com/<code>.svg)
const languages = {
  fr: {
    code: 'fr',
    name: 'Français',
    locale: 'fr-FR',
    flag: 'fr',
    direction: 'ltr',
  },
  en: {
    code: 'en',
    name: 'English',
    locale: 'en-US',
    flag: 'gb',
    direction: 'ltr',
  },
  ar: {
    code: 'ar',
    name: 'العربية',
    locale: 'ar-SA',
    flag: 'sa',
    direction: 'rtl',
  },
  es: {
    code: 'es',
    name: 'Español',
    locale: 'es-ES',
    flag: 'es',
    direction: 'ltr',
  },
};

const defaultLanguage = 'fr';

module.exports = { languages, defaultLanguage };