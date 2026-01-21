import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { User } from 'lucide-react';
import api from '../utils/api';
import { setUser } from '../store/slices/authSlice';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const Profile = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [isAuthenticated]);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      dispatch(setUser(response.data));
      setFormData({
        full_name: response.data.full_name,
        email: response.data.email,
      });
    } catch (error) {
      toast.error('Failed to load profile');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const response = await api.put('/auth/profile', formData);
      dispatch(setUser(response.data));
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen py-12" data-testid="profile-page">
      <div className="container mx-auto px-6 md:px-12 lg:px-24">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-serif font-bold text-foreground">My Profile</h1>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="profile-form">
              <div>
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="mt-1"
                  data-testid="profile-name-input"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1"
                  data-testid="profile-email-input"
                />
              </div>

              <Button
                type="submit"
                disabled={updating}
                className="w-full rounded-full py-6 bg-primary hover:bg-primary/90"
                data-testid="update-profile-button"
              >
                {updating ? 'Updating...' : 'Update Profile'}
              </Button>
            </form>

            <div className="mt-8 pt-8 border-t border-border">
              <h3 className="font-semibold mb-2">Account Information</h3>
              <p className="text-sm text-muted-foreground">Role: {user?.role}</p>
              <p className="text-sm text-muted-foreground">
                Member since: {new Date(user?.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
