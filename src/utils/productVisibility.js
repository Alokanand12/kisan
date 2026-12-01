export function isMarketplaceProductVisible(product) {
  const status = String(product?.status || 'Active').toLowerCase();
  const review = String(product?.moderationStatus || product?.approvalStatus || 'approved').toLowerCase();
  return !['inactive', 'rejected'].includes(status) && review === 'approved';
}
