import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      navigate('/');
      return;
    }

    checkPaymentStatus(sessionId);
  }, [searchParams]);

  const checkPaymentStatus = async (sessionId) => {
    let attempts = 0;
    const maxAttempts = 5;
    const pollInterval = 2000;

    const poll = async () => {
      if (attempts >= maxAttempts) {
        toast.error('Payment verification timed out');
        setChecking(false);
        return;
      }

      try {
        const response = await api.get(`/checkout/status/${sessionId}`);
        
        if (response.data.payment_status === 'paid') {
          setPaymentStatus('success');
          setOrderId(response.data.order_id);
          setChecking(false);
          toast.success('Payment successful!');
        } else if (response.data.status === 'expired') {
          setPaymentStatus('failed');
          setChecking(false);
          toast.error('Payment session expired');
        } else {
          attempts++;
          setTimeout(poll, pollInterval);
        }
      } catch (error) {
        toast.error('Error verifying payment');
        setChecking(false);
      }
    };

    poll();
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="checking-payment">
        <div className="text-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-bold mb-2">Verifying your payment...</h2>
          <p className="text-muted-foreground">Please wait while we confirm your order</p>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="payment-success">
        <div className="max-w-md w-full text-center p-8">
          <CheckCircle className="h-24 w-24 text-accent mx-auto mb-6" />
          <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground mb-8">
            Thank you for your purchase. Your order has been confirmed and will be shipped soon.
          </p>
          <div className="space-y-4">
            <Button
              onClick={() => navigate(`/orders/${orderId}`)}
              className="w-full rounded-full py-6 bg-primary hover:bg-primary/90"
              data-testid="view-order-button"
            >
              View Order Details
            </Button>
            <Button
              onClick={() => navigate('/products')}
              variant="outline"
              className="w-full rounded-full py-6"
              data-testid="continue-shopping-success-button"
            >
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" data-testid="payment-failed">
      <div className="max-w-md w-full text-center p-8">
        <div className="h-24 w-24 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl text-destructive">✕</span>
        </div>
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
          Payment Failed
        </h1>
        <p className="text-muted-foreground mb-8">
          Sorry, your payment could not be processed. Please try again.
        </p>
        <div className="space-y-4">
          <Button
            onClick={() => navigate('/cart')}
            className="w-full rounded-full py-6 bg-primary hover:bg-primary/90"
            data-testid="retry-payment-button"
          >
            Return to Cart
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;
