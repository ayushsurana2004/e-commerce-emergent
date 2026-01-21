import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import api from '../utils/api';
import { setCart } from '../store/slices/cartSlice';
import { Button } from '../components/ui/button';
import { formatPrice } from '../utils/helpers';
import { toast } from 'sonner';

const Cart = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [isAuthenticated]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const cartResponse = await api.get('/cart');
      setCartItems(cartResponse.data.items);
      
      const productIds = [...new Set(cartResponse.data.items.map(item => item.product_id))];
      const productPromises = productIds.map(id => api.get(`/products/${id}`));
      const productResponses = await Promise.all(productPromises);
      
      const productsMap = {};
      productResponses.forEach(response => {
        productsMap[response.data.id] = response.data;
      });
      setProducts(productsMap);
      
      dispatch(setCart(cartResponse.data.items));
    } catch (error) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, size, color, newQuantity) => {
    setUpdating(true);
    try {
      await api.put(`/cart/items/${productId}?size=${size}&color=${color}`, {
        quantity: newQuantity,
      });
      await fetchCart();
      toast.success('Cart updated');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update cart');
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (productId, size, color) => {
    setUpdating(true);
    try {
      await api.delete(`/cart/items/${productId}?size=${size}&color=${color}`);
      await fetchCart();
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    } finally {
      setUpdating(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const product = products[item.product_id];
      if (product) {
        return total + (product.price * item.quantity);
      }
      return total;
    }, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="empty-cart">
        <div className="text-center">
          <ShoppingBag className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-serif font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Start adding some items to your cart</p>
          <Button
            onClick={() => navigate('/products')}
            className="rounded-full px-8 py-6 bg-primary hover:bg-primary/90"
            data-testid="continue-shopping-button"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  const total = calculateTotal();

  return (
    <div className="min-h-screen py-12" data-testid="cart-page">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8" data-testid="cart-title">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, index) => {
              const product = products[item.product_id];
              if (!product) return null;

              return (
                <div
                  key={`${item.product_id}-${item.size}-${item.color}-${index}`}
                  className="bg-card p-6 rounded-xl shadow-sm"
                  data-testid={`cart-item-${item.product_id}`}
                >
                  <div className="flex gap-6">
                    <img
                      src={product.images[0] || 'https://via.placeholder.com/150'}
                      alt={product.name}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-serif text-lg font-semibold mb-2">{product.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.size && `Size: ${item.size}`}
                        {item.size && item.color && ' • '}
                        {item.color && `Color: ${item.color}`}
                      </p>
                      <p className="text-lg font-bold text-primary">{formatPrice(product.price)}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.product_id, item.size || '', item.color || '')}
                        disabled={updating}
                        data-testid={`remove-item-${item.product_id}`}
                      >
                        <Trash2 className="h-5 w-5 text-destructive" />
                      </Button>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.product_id, item.size || '', item.color || '', item.quantity - 1)}
                          disabled={item.quantity === 1 || updating}
                          data-testid={`decrease-${item.product_id}`}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium" data-testid={`quantity-${item.product_id}`}>
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.product_id, item.size || '', item.color || '', item.quantity + 1)}
                          disabled={item.quantity >= product.stock || updating}
                          data-testid={`increase-${item.product_id}`}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card p-6 rounded-xl shadow-sm sticky top-24">
              <h2 className="text-xl font-serif font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span data-testid="cart-subtotal">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{total > 50 ? 'Free' : formatPrice(5.99)}</span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary" data-testid="cart-total">
                      {formatPrice(total > 50 ? total : total + 5.99)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                className="w-full rounded-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                data-testid="proceed-to-checkout-button"
              >
                Proceed to Checkout
              </Button>
              
              <Button
                onClick={() => navigate('/products')}
                variant="ghost"
                className="w-full mt-4"
                data-testid="continue-shopping-link"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
