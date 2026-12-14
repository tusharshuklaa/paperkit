import type { FormValues } from './form-schema';

type CompanyId = FormValues['companyId'];

// Bundled via new URL (not public/): apps/web embeds this package and has no copy of public files.
export const fuelCompanies: Record<CompanyId, { name: string; logo: string }> = {
  iocl: { name: 'IOCL', logo: new URL('./logos/iocl.png', import.meta.url).href },
  bpcl: { name: 'BPCL', logo: new URL('./logos/bpcl.png', import.meta.url).href },
  hpcl: { name: 'HPCL', logo: new URL('./logos/hpcl.png', import.meta.url).href },
  nayara: { name: 'Nayara', logo: new URL('./logos/nayara.png', import.meta.url).href },
  'jio-bp': { name: 'Jio-bp', logo: new URL('./logos/jio-bp.png', import.meta.url).href },
  shell: { name: 'Shell', logo: new URL('./logos/shell.png', import.meta.url).href },
  other: { name: 'Other (upload logo)', logo: '' },
};
