import '../../../fuel-receipt/app/globals.css';
import { canonicalOrigin } from '../../lib/canonical-origin';

const origin = canonicalOrigin();

export const metadata = {
  title: 'Fuel Receipt | PaperKit',
  description: 'Prepare and print a fuel station receipt for petrol or diesel.',
  ...(origin
    ? {
        alternates: { canonical: '/fuel-receipt' },
        openGraph: {
          title: 'Fuel Receipt | PaperKit',
          url: new URL('/fuel-receipt', origin).href,
          type: 'website' as const,
        },
      }
    : {}),
};

export { default } from '../../../fuel-receipt/app/page';
