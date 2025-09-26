
export enum LanguageCode {
  EN = 'en',
  HI = 'hi',
  MR = 'mr',
  GU = 'gu',
  BN = 'bn',
  TA = 'ta',
  TE = 'te',
  BH = 'bh',
}

export interface Language {
  code: LanguageCode;
  name: string;
}
