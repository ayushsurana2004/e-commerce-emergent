import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Users, ShoppingBag, DollarSign, Package } from 'lucide-react';
import api from '../utils/api';
import { formatPrice } from '../utils/helpers';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [isAuthenticated, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/products?limit=10'),
        api.get('/admin/orders?limit=10'),
        api.get('/admin/users?limit=10'),
      ]);

      setStats(statsRes.data);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { order_status: newStatus });
      toast.success('Order status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle`);
      toast.success('User status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleToggleProductStatus = async (productId, currentStatus) => {
    try {
      await api.put(`/admin/products/${productId}`, { is_active: !currentStatus });
      toast.success('Product status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update product');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-muted/30" data-testid="admin-dashboard">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8" data-testid="admin-title">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-card p-6 rounded-xl shadow-sm" data-testid="stat-users">
            <div className="flex items-center justify-between mb-4">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats?.total_users || 0}</p>
            <p className="text-muted-foreground text-sm">Total Users</p>
          </div>

          <div className="bg-card p-6 rounded-xl shadow-sm" data-testid="stat-orders">
            <div className="flex items-center justify-between mb-4">
              <ShoppingBag className="h-8 w-8 text-accent" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats?.total_orders || 0}</p>
            <p className="text-muted-foreground text-sm">Total Orders</p>
          </div>

          <div className="bg-card p-6 rounded-xl shadow-sm" data-testid="stat-revenue">
            <div className="flex items-center justify-between mb-4">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-foreground">{formatPrice(stats?.total_revenue || 0)}</p>
            <p className="text-muted-foreground text-sm">Total Revenue</p>
          </div>

          <div className="bg-card p-6 rounded-xl shadow-sm" data-testid="stat-products">
            <div className="flex items-center justify-between mb-4">
              <Package className="h-8 w-8 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground">{stats?.total_products || 0}</p>
            <p className="text-muted-foreground text-sm">Active Products</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card p-6 rounded-xl shadow-sm">
            <h2 className="text-2xl font-serif font-bold mb-6">Recent Orders</h2>
            <div className="space-y-4">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex justify-between items-center pb-4 border-b border-border last:border-0" data-testid={`admin-order-${order.id}`}>
                  <div>
                    <p className="font-medium">#{order.order_number}</p>
                    <p className="text-sm text-muted-foreground capitalize">{order.order_status}</p>
                  </div>
                  <p className="font-bold text-primary">{formatPrice(order.total_amount)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card p-6 rounded-xl shadow-sm">
            <h2 className="text-2xl font-serif font-bold mb-6">Recent Users</h2>
            <div className="space-y-4">
              {users.slice(0, 5).map((user) => (
                <div key={user.id} className="flex justify-between items-center pb-4 border-b border-border last:border-0" data-testid={`admin-user-${user.id}`}>
                  <div>
                    <p className="font-medium">{user.full_name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${user.is_active ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'}`}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-card p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-serif font-bold mb-6">Product Management</h2>
          <div className="space-y-4">
            {products.slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center justify-between pb-4 border-b border-border last:border-0" data-testid={`admin-product-${product.id}`}>
                <div className="flex items-center gap-4">
                  <img
                    src={product.images[0] || 'https://via.placeholder.com/80'}
                    alt={product.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">Stock: {product.stock}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-bold text-primary">{formatPrice(product.price)}</p>
                  <span className={`text-xs px-3 py-1 rounded-full ${product.is_active ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'}`}>
                    {product.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
