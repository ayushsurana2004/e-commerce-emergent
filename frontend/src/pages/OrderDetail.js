import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import { formatPrice, formatDate } from '../utils/helpers';
import { toast } from 'sonner';

const OrderDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrder();
  }, [id, isAuthenticated]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      toast.error('Order not found');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="min-h-screen py-12" data-testid="order-detail-page">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-serif font-bold text-foreground mb-2">Order Details</h1>
          <p className="text-muted-foreground mb-8">Order #{order.order_number}</p>

          <div className="bg-card p-8 rounded-xl shadow-sm space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Order Status</h3>
                <p className="text-muted-foreground capitalize">{order.order_status}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Payment Status</h3>
                <p className="text-muted-foreground capitalize">{order.payment_status}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Order Date</h3>
                <p className="text-muted-foreground">{formatDate(order.created_at)}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Total Amount</h3>
                <p className="text-2xl font-bold text-primary">{formatPrice(order.total_amount)}</p>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="font-semibold mb-4">Shipping Address</h3>
              <p className="text-muted-foreground">{order.shipping_address.full_name}</p>
              <p className="text-muted-foreground">{order.shipping_address.address_line1}</p>
              {order.shipping_address.address_line2 && (
                <p className="text-muted-foreground">{order.shipping_address.address_line2}</p>
              )}
              <p className="text-muted-foreground">
                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
              </p>
              <p className="text-muted-foreground">{order.shipping_address.phone}</p>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="font-semibold mb-4">Order Items</h3>
              <div className="space-y-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center">
                    <img
                      src={item.product_image || 'https://via.placeholder.com/100'}
                      alt={item.product_name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{item.product_name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {item.quantity}
                        {item.size && ` • Size: ${item.size}`}
                        {item.color && ` • Color: ${item.color}`}
                      </p>
                    </div>
                    <p className="font-bold text-primary">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
