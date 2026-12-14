import { expect, test } from 'bun:test';
import { CATEGORY_LABELS, tools } from '@repo/tool-registry';

test('ships the live driver and fuel tools and one Coming Soon tool', () => {
  expect(tools).toEqual([
    {
      id: 'salary-slip',
      name: 'Driver Salary Slip',
      description:
        'Prepare a driver salary receipt with payment details, vehicle number, optional declaration, and signature.',
      category: 'disbursement-voucher',
      format: 'A4 · SLIP',
      icon: 'car',
      order: 1,
      status: 'live',
      href: '/driver-salary-slip',
    },
    {
      id: 'fuel-receipt',
      name: 'Fuel Receipt',
      description:
        'Prepare a petrol or diesel receipt in an Indian fuel station layout, with litres worked out from the rate, a Fuel Company logo, and thermal, dot-matrix or cash memo templates.',
      category: 'expense-proof',
      format: 'THERMAL · A6',
      icon: 'fuel',
      order: 2,
      status: 'live',
      href: '/fuel-receipt',
    },
    {
      id: 'rent-receipt',
      name: 'House Rent Receipt',
      description:
        'Legally formatted HRA rent declarations supporting mandatory Landlord PAN declaration (>₹1L/yr), revenue stamp guidelines, and multi-quarter batching.',
      category: 'tax-exemption',
      format: '3-PER-PAGE A4',
      icon: 'home',
      order: 3,
      status: 'coming-soon',
    },
  ]);
  expect(CATEGORY_LABELS).toEqual({
    'disbursement-voucher': 'Disbursement Voucher',
    'expense-proof': 'Expense Proof',
    'tax-exemption': 'Tax Exemption · 10(13A)',
  });
  for (const tool of tools.slice(2)) {
    expect(tool).not.toHaveProperty('href');
  }
});
