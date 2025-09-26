
import type { Language } from './types';
import { LanguageCode } from './types';

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: LanguageCode.EN, name: 'English' },
  { code: LanguageCode.HI, name: 'Hindi' },
  { code: LanguageCode.MR, name: 'Marathi' },
  { code: LanguageCode.GU, name: 'Gujarati' },
  { code: LanguageCode.BN, name: 'Bengali' },
  { code: LanguageCode.TA, name: 'Tamil' },
  { code: LanguageCode.TE, name: 'Telugu' },
  { code: LanguageCode.BH, name: 'Bhojpuri' },
];
