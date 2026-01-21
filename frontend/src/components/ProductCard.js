import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { formatPrice } from '../utils/helpers';

const ProductCard = ({ product }) => {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group block"
      data-testid={`product-card-${product.id}`}
    >
      <div className="bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 h-full">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={product.images[0] || 'https://via.placeholder.com/400x533'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            data-testid={`product-image-${product.id}`}
          />
          {product.is_featured && (
            <div className="absolute top-3 left-3 bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-medium">
              Featured
            </div>
          )}
          {product.stock < 10 && product.stock > 0 && (
            <div className="absolute top-3 right-3 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-medium">
              Low Stock
            </div>
          )}
        </div>

        <div className="p-4">
          <h3
            className="font-serif text-lg font-semibold text-foreground mb-1 line-clamp-2"
            data-testid={`product-name-${product.id}`}
          >
            {product.name}
          </h3>

          <p className="text-sm text-muted-foreground mb-2">{product.category}</p>

          <div className="flex items-center gap-1 mb-3">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm font-medium" data-testid={`product-rating-${product.id}`}>
              {product.rating.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">
              ({product.reviews_count})
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span
              className="text-xl font-bold text-primary font-serif"
              data-testid={`product-price-${product.id}`}
            >
              {formatPrice(product.price)}
            </span>
            {product.stock === 0 && (
              <span className="text-xs text-destructive font-medium">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
