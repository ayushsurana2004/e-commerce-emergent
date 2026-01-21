import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Package } from 'lucide-react';
import api from '../utils/api';
import { formatPrice, formatDate } from '../utils/helpers';
import { toast } from 'sonner';

const Orders = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'text-accent bg-accent/10';
      case 'shipped':
        return 'text-primary bg-primary/10';
      case 'processing':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="no-orders">
        <div className="text-center">
          <Package className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-serif font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12" data-testid="orders-page">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8">My Orders</h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block bg-card p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
              data-testid={`order-${order.id}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-mono text-sm text-muted-foreground mb-1">
                    Order #{order.order_number}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {formatPrice(order.total_amount)}
                  </p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-2 capitalize ${getStatusColor(order.order_status)}`}>
                    {order.order_status}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 overflow-x-auto">
                {order.items.slice(0, 4).map((item, idx) => (
                  <img
                    key={idx}
                    src={item.product_image || 'https://via.placeholder.com/80'}
                    alt={item.product_name}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                ))}
                {order.items.length > 4 && (
                  <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center">
                    <p className="text-sm font-medium">+{order.items.length - 4}</p>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;
