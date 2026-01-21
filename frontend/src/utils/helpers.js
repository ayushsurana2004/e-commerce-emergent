export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const calculateCartTotal = (items, products) => {
  if (!items || !products) return 0;
  
  return items.reduce((total, item) => {
    const product = products.find(p => p.id === item.product_id);
    if (product) {
      return total + (product.price * item.quantity);
    }
    return total;
  }, 0);
};
