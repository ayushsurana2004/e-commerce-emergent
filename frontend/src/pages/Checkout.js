import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { formatPrice } from '../utils/helpers';
import { toast } from 'sonner';

const Checkout = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [shippingInfo, setShippingInfo] = useState({
    full_name: user?.full_name || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States',
    phone: '',
  });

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
      if (cartResponse.data.items.length === 0) {
        navigate('/cart');
        return;
      }

      setCartItems(cartResponse.data.items);
      
      const productIds = [...new Set(cartResponse.data.items.map(item => item.product_id))];
      const productPromises = productIds.map(id => api.get(`/products/${id}`));
      const productResponses = await Promise.all(productPromises);
      
      const productsMap = {};
      productResponses.forEach(response => {
        productsMap[response.data.id] = response.data;
      });
      setProducts(productsMap);
    } catch (error) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const subtotal = cartItems.reduce((total, item) => {
      const product = products[item.product_id];
      if (product) {
        return total + (product.price * item.quantity);
      }
      return total;
    }, 0);
    return subtotal;
  };

  const handleInputChange = (e) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    
    if (!shippingInfo.full_name || !shippingInfo.address_line1 || !shippingInfo.city || 
        !shippingInfo.state || !shippingInfo.postal_code || !shippingInfo.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setProcessing(true);
    try {
      const total = calculateTotal();
      const shipping = total > 50 ? 0 : 5.99;
      const finalTotal = total + shipping;

      const orderItems = cartItems.map(item => {
        const product = products[item.product_id];
        return {
          product_id: item.product_id,
          product_name: product.name,
          product_image: product.images[0] || '',
          quantity: item.quantity,
          price: product.price,
          size: item.size || '',
          color: item.color || '',
        };
      });

      const response = await api.post('/checkout', {
        items: orderItems,
        total_amount: finalTotal,
        shipping_address: shippingInfo,
      });

      window.location.href = response.data.url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Checkout failed');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const total = calculateTotal();
  const shipping = total > 50 ? 0 : 5.99;
  const finalTotal = total + shipping;

  return (
    <div className="min-h-screen py-12" data-testid="checkout-page">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8" data-testid="checkout-title">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-card p-8 rounded-xl shadow-sm">
              <h2 className="text-2xl font-serif font-bold mb-6">Shipping Information</h2>
              <form onSubmit={handleCheckout} className="space-y-6" data-testid="checkout-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="full_name">Full Name*</Label>
                    <Input
                      id="full_name"
                      name="full_name"
                      required
                      value={shippingInfo.full_name}
                      onChange={handleInputChange}
                      className="mt-1"
                      data-testid="shipping-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number*</Label>
                    <Input
                      id="phone"
                      name="phone"
                      required
                      value={shippingInfo.phone}
                      onChange={handleInputChange}
                      className="mt-1"
                      data-testid="shipping-phone-input"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address_line1">Address Line 1*</Label>
                  <Input
                    id="address_line1"
                    name="address_line1"
                    required
                    value={shippingInfo.address_line1}
                    onChange={handleInputChange}
                    className="mt-1"
                    data-testid="shipping-address1-input"
                  />
                </div>

                <div>
                  <Label htmlFor="address_line2">Address Line 2</Label>
                  <Input
                    id="address_line2"
                    name="address_line2"
                    value={shippingInfo.address_line2}
                    onChange={handleInputChange}
                    className="mt-1"
                    data-testid="shipping-address2-input"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="city">City*</Label>
                    <Input
                      id="city"
                      name="city"
                      required
                      value={shippingInfo.city}
                      onChange={handleInputChange}
                      className="mt-1"
                      data-testid="shipping-city-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State*</Label>
                    <Input
                      id="state"
                      name="state"
                      required
                      value={shippingInfo.state}
                      onChange={handleInputChange}
                      className="mt-1"
                      data-testid="shipping-state-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postal_code">Postal Code*</Label>
                    <Input
                      id="postal_code"
                      name="postal_code"
                      required
                      value={shippingInfo.postal_code}
                      onChange={handleInputChange}
                      className="mt-1"
                      data-testid="shipping-postal-input"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={processing}
                  className="w-full rounded-full py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 mt-8"
                  data-testid="place-order-button"
                >
                  {processing ? 'Processing...' : 'Place Order & Pay'}
                </Button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card p-6 rounded-xl shadow-sm sticky top-24">
              <h2 className="text-xl font-serif font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                {cartItems.map((item) => {
                  const product = products[item.product_id];
                  if (!product) return null;

                  return (
                    <div key={`${item.product_id}-${item.size}-${item.color}`} className="flex gap-4">
                      <img
                        src={product.images[0] || 'https://via.placeholder.com/80'}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm line-clamp-2">{product.name}</h4>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        <p className="text-sm font-bold text-primary">{formatPrice(product.price * item.quantity)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="border-t border-border pt-4 space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary" data-testid="checkout-total">{formatPrice(finalTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
