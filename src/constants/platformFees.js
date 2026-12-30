export const PLATFORM_FEE_PERCENT = 5;
export const PAYMENT_SLA_TEXT = 'Delivery ke 48 ghante mein payment';

export const DEMO_SUPPORT_HELPLINE = '+91 1800-000-0000 (Demo)';
export const DEMO_SUPPORT_WHATSAPP = '+91 90000-00000 (Demo WhatsApp)';
export const DEMO_SUPPORT_EMAIL = '13vbhoomi@gmail.com';

export const FARMER_VERIFICATION_STORAGE_KEY = 'kisansetu_farmer_verifications';
export const DISPUTES_STORAGE_KEY = 'kisansetu_disputes';

// Illustrative MSP reference per kg (₹/kg, demo values for price fairness comparison)
export const DEMO_MSP_BY_CATEGORY = {
  Grains: 24,
  Pulses: 68,
  Spices: 120,
};

export function calculateFarmerPayout(grossAmount) {
  const gross = Math.max(0, Number(grossAmount) || 0);
  const feeAmount = Math.round(((gross * PLATFORM_FEE_PERCENT) / 100) * 100) / 100;
  const netAmount = Math.max(0, Math.round((gross - feeAmount) * 100) / 100);
  return { gross, feePercent: PLATFORM_FEE_PERCENT, feeAmount, netAmount };
}
