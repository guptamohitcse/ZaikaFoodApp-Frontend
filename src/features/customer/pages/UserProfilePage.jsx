import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '../../../components/common/Header';
import CravFooter from '../../../components/visual/CravFooter';
import ForgotPasswordModal from '../../auth/components/ForgotPasswordModal';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { User, MapPin, Lock, Plus, Trash2, CheckCircle2, KeyRound, Save, Star } from 'lucide-react';

export const UserProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const { cartCount } = useCart();

  // Profile form
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    houseNumber: user?.houseNumber || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Saved addresses
  const [addresses, setAddresses] = useState([]);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    houseNumber: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [addingAddr, setAddingAddr] = useState(false);

  // Change Password
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changingPwd, setChangingPwd] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        fullName: user.fullName || '',
        phone: user.phone || '',
        houseNumber: user.houseNumber || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
      });
    }
  }, [user]);

  const loadAddresses = useCallback(async () => {
    try {
      const res = await api.get('/api/user/addresses');
      if (res.data?.success) setAddresses(res.data.data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/api/user/profile', profile);
      if (res.data?.success) {
        toast.success('Profile updated!');
        await refreshUser();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    try {
      const res = await api.post('/api/user/addresses', newAddr);
      if (res.data?.success) {
        toast.success('Address added!');
        setNewAddr({ label: 'Home', houseNumber: '', city: '', state: '', pincode: '', isDefault: false });
        await Promise.all([loadAddresses(), refreshUser()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add address');
    } finally {
      setAddingAddr(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.put(`/api/user/addresses/${id}/default`);
      toast.success('Default address updated!');
      await Promise.all([loadAddresses(), refreshUser()]);
    } catch {
      toast.error('Failed to set default address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/api/user/addresses/${id}`);
      toast.success('Address removed');
      loadAddresses();
    } catch {
      toast.error('Failed to delete address');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setChangingPwd(true);
    try {
      const res = await api.post('/api/user/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      toast.success(res.data?.message || 'Password changed!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5E3CD] dark:bg-[#140806] text-[#1a0a06] dark:text-[#F5E3CD] transition-colors">
      <Header cartCount={cartCount} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F91914] dark:text-[#FFD750] tracking-tight">
            MY ACCOUNT &amp; ADDRESSES
          </h1>
          <p className="text-sm text-[#6b4c3b] dark:text-[#F5E3CD]/70">
            Manage your personal details, saved delivery addresses, and password security.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Profile Details */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <User size={18} className="text-[#F91914]" /> Personal Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Username</label>
                <input disabled value={user?.username || ''} className="w-full px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 opacity-70" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Email</label>
                <input disabled value={user?.email || ''} className="w-full px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 opacity-70" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Full Name</label>
                <input required value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Phone</label>
                <input placeholder="+91 98765 43210" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Primary House / Street</label>
                <input placeholder="Flat 402, Rose Residency" value={profile.houseNumber} onChange={(e) => setProfile({ ...profile, houseNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">City</label>
                <input placeholder="Mumbai" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">State</label>
                <input placeholder="Maharashtra" value={profile.state} onChange={(e) => setProfile({ ...profile, state: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Pincode</label>
                <input maxLength={10} placeholder="400001" value={profile.pincode} onChange={(e) => setProfile({ ...profile, pincode: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className="w-full py-3 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
              <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Profile Details'}
            </button>
          </form>

          {/* Change Password & Forgot Password */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-4 flex flex-col justify-between">
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Lock size={18} className="text-[#F91914]" /> Change Password
                </h2>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#F91914] dark:text-[#FFD750] hover:underline"
                >
                  <KeyRound size={13} /> Forgot Password?
                </button>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Current Password</label>
                  <input type="password" required value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} placeholder="••••••••" className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">New Password</label>
                  <input type="password" required minLength={6} value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} placeholder="Min 6 characters" className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6b4c3b] dark:text-[#F5E3CD]/70 block mb-1">Confirm New Password</label>
                  <input type="password" required minLength={6} value={pwdForm.confirmPassword} onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} placeholder="Repeat new password" className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none focus:border-[#F91914]" />
                </div>
              </div>
              <button type="submit" disabled={changingPwd} className="w-full py-3 rounded-xl bg-[#1a0a06] dark:bg-[#FFD750] text-[#F5E3CD] dark:text-[#1a0a06] font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                {changingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </form>

            <div className="pt-4 border-t border-black/10 dark:border-white/10 text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/65">
              Don&apos;t remember your current password? Click <strong>Forgot Password?</strong> above to reset via 6-digit email OTP.
            </div>
          </div>
        </div>

        {/* Multiple Saved Delivery Addresses */}
        <div className="rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/10 shadow-lg p-6 space-y-5">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <MapPin size={18} className="text-[#F91914]" /> Saved Delivery Addresses ({addresses.length})
          </h2>

          {addresses.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div key={addr.id} className={`p-4 rounded-2xl border-2 flex items-start justify-between gap-3 ${addr.isDefault ? 'border-[#F91914] bg-[#F91914]/5' : 'border-black/10 dark:border-white/10'}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1a0a06] dark:bg-[#FFD750] text-[#F5E3CD] dark:text-[#1a0a06] text-[11px] font-bold uppercase">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={12} /> Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold">{addr.houseNumber}</p>
                    <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70">{addr.city}, {addr.state} - {addr.pincode}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr.id)}
                        title="Set as default"
                        className="p-2 rounded-lg text-amber-600 hover:bg-amber-500/15"
                      >
                        <Star size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      title="Delete address"
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/15"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add New Address Form */}
          <form onSubmit={handleAddAddress} className="pt-4 border-t border-black/10 dark:border-white/10 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Plus size={15} className="text-[#F91914]" /> Add New Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
              <select
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
              <input required placeholder="House / Flat & Street" value={newAddr.houseNumber} onChange={(e) => setNewAddr({ ...newAddr, houseNumber: e.target.value })} className="lg:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none" />
              <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none" />
              <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 outline-none" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <input required maxLength={10} placeholder="Pincode (e.g. 400001)" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm outline-none" />
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={newAddr.isDefault} onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })} />
                  Set as default
                </label>
              </div>
              <button type="submit" disabled={addingAddr} className="px-6 py-2.5 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] text-[#F5E3CD] font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50">
                <Plus size={15} /> {addingAddr ? 'Adding...' : 'Save Address'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} defaultEmail={user?.email || ''} />
      <CravFooter />
    </div>
  );
};

export default UserProfilePage;
