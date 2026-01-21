import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { Button } from './ui/button';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center" data-testid="logo-link">
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
              Fashion Store
            </h1>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-foreground hover:text-primary transition-colors duration-200 font-medium"
              data-testid="nav-home-link"
            >
              Home
            </Link>
            <Link
              to="/products"
              className="text-foreground hover:text-primary transition-colors duration-200 font-medium"
              data-testid="nav-products-link"
            >
              Products
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/cart" className="relative" data-testid="cart-link">
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-secondary"
                data-testid="cart-button"
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span
                    className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
                    data-testid="cart-count"
                  >
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>

            {isAuthenticated ? (
              <>
                {user?.role === 'admin' && (
                  <Link to="/admin" data-testid="admin-link">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-secondary"
                      data-testid="admin-button"
                    >
                      <LayoutDashboard className="h-5 w-5" />
                    </Button>
                  </Link>
                )}

                <Link to="/profile" data-testid="profile-link">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-secondary"
                    data-testid="profile-button"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="hover:bg-secondary"
                  data-testid="logout-button"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <Link to="/login" data-testid="login-link">
                <Button
                  className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                  data-testid="login-nav-button"
                >
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
