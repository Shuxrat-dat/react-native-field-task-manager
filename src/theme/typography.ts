import { TextStyle } from 'react-native';

export const fontSizes = {
  caption: 11,
  footnote: 12,
  subhead: 13,
  body: 15,
  headline: 16,
  title3: 18,
  title2: 20,
  title1: 24,
  largeTitle: 28,
};

export const fontWeights: { [key: string]: TextStyle['fontWeight'] } = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};
