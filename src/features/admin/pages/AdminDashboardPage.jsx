import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { brandConfig } from '../../../config/brand.config';
import { Modal } from '../../../components/common/Modal';
import { AdminCharts } from '../components/AdminCharts';
import { AdminProductModal } from '../components/AdminProductModal';
import ReservationsManagerPanel from '../../../components/common/ReservationsManagerPanel';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, ShoppingBag, DollarSign, TrendingUp, LogOut, Plus,
  Trash2, Eye, Package, BarChart3, ShieldPlus, Sun, Moon, Star,
  MessageSquare, Search, Bell, ChefHat, Wallet, CheckCircle2, FileText,
  Truck, Zap, Megaphone, ShoppingCart
} from 'lucide-react';

const PERIODS = ['daily', 'monthly', 'yearly', 'overall'];

export const AdminDashboardPage = () => {
  const { user, logout } = useAuth();
  const [period, setPeriod] = useState('overall');
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [report, setReport] = useState(null);
  const [products, setProducts] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [cooks, setCooks] = useState([]);
  const [salaries, setSalaries] = useState([]);

  const [modalType, setModalType] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', stock: '', veg: true, categoryName: 'Burgers', imageUrl: '/images/products/burger-1.webp'
  });
  const [newStaff, setNewStaff] = useState({ username: '', fullName: '', email: '', password: '' });
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [targetId, setTargetId] = useState('');
  const [targetUser, setTargetUser] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  // Cook Salary form
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [salaryForm, setSalaryForm] = useState({
    cookId: '',
    salaryMonth: currentMonth,
    baseSalary: '18000',
    bonus: '0',
    notes: '',
  });
  const [savingSalary, setSavingSalary] = useState(false);

  const sectionRefs = {
    overview: useRef(null),
    invoices: useRef(null),
    salary: useRef(null),
    catalog: useRef(null),
    feedback: useRef(null),
  };

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const loadDashboardData = useCallback(async (selectedPeriod) => {
    try {
      const [repRes, prodRes, ratRes, invRes, cooksRes, salRes] = await Promise.all([
        api.get(`/admin/reports/${selectedPeriod}`),
        api.get('/admin/products'),
        api.get('/api/ratings/all').catch(() => ({ data: { success: false } })),
        api.get('/admin/invoices').catch(() => ({ data: { success: false } })),
        api.get('/admin/cooks').catch(() => ({ data: { success: false } })),
        api.get('/admin/cook-salaries').catch(() => ({ data: { success: false } })),
      ]);
      if (repRes.data?.success) setReport(repRes.data.data);
      if (prodRes.data?.success) setProducts(prodRes.data.data || []);
      if (ratRes.data?.success) setRatings(ratRes.data.data || []);
      if (invRes.data?.success) setInvoices(invRes.data.data || []);
      if (cooksRes.data?.success) {
        const list = cooksRes.data.data || [];
        setCooks(list);
        if (list.length > 0) {
          setSalaryForm((prev) => ({ ...prev, cookId: prev.cookId || String(list[0].id) }));
        }
      }
      if (salRes.data?.success) setSalaries(salRes.data.data || []);
    } catch {
      toast.error('Failed to sync dashboard data');
    }
  }, []);

  useEffect(() => { loadDashboardData(period); }, [period, loadDashboardData]);

  const jumpTo = (tab) => {
    setActiveTab(tab);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/products', {
        ...newProduct, price: parseFloat(newProduct.price), stock: parseInt(newProduct.stock, 10)
      });
      toast.success('Product added successfully!');
      setModalType(null);
      loadDashboardData(period);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setCreatingStaff(true);
    const endpoint = modalType === 'CREATE_COOK' ? '/admin/users/create-cook' : '/admin/users/create-admin';
    try {
      const res = await api.post(endpoint, newStaff);
      toast.success(res.data?.message || `Account @${newStaff.username} created!`);
      setNewStaff({ username: '', fullName: '', email: '', password: '' });
      setModalType(null);
      loadDashboardData(period);
    } catch (err) {
      toast.error(err.response?.data?.message || err.customMessage || 'Failed to create account');
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleDeleteProduct = async (idToDelete) => {
    try {
      await api.delete(`/admin/products/${idToDelete}`);
      toast.success(`Product #${idToDelete} marked inactive`);
      loadDashboardData(period);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleFetchUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.get(`/admin/users/${targetId}`);
      if (res.data?.success) setTargetUser(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'User not found');
    }
  };

  const handleAddSalary = async (e) => {
    e.preventDefault();
    if (!salaryForm.cookId) {
      toast.error('Please select a cook');
      return;
    }
    setSavingSalary(true);
    try {
      const res = await api.post('/admin/cook-salaries', {
        cookId: Number(salaryForm.cookId),
        salaryMonth: salaryForm.salaryMonth,
        baseSalary: Number(salaryForm.baseSalary),
        bonus: Number(salaryForm.bonus || 0),
        notes: salaryForm.notes,
      });
      if (res.data?.success) {
        toast.success('Cook monthly salary added!');
        setSalaryForm((prev) => ({ ...prev, bonus: '0', notes: '' }));
        loadDashboardData(period);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add salary');
    } finally {
      setSavingSalary(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await api.put(`/admin/cook-salaries/${id}/pay`);
      toast.success('Salary marked as PAID!');
      loadDashboardData(period);
    } catch {
      toast.error('Failed to mark salary paid');
    }
  };

  const handleDeleteSalary = async (id) => {
    try {
      await api.delete(`/admin/cook-salaries/${id}`);
      toast.success('Salary entry removed');
      loadDashboardData(period);
    } catch {
      toast.error('Failed to remove salary entry');
    }
  };

  const totalRev = Number(report?.totalRevenue || 0);
  const totalOrd = Number(report?.totalOrders || 0);
  const todayRev = Number(report?.details?.todayRevenue || 0);
  const todayOrd = Number(report?.details?.todayOrders || 0);
  const payMap = report?.details?.paymentBreakdown || { RAZORPAY: 0, UPI: 0, COD: 0 };
  const pendingCookingCount = invoices.filter((i) => i.kitchenStatus === 'COOKING' || i.kitchenStatus === 'READY').length;
  const topSelling = Array.isArray(report?.details?.topSellingProducts) ? report.details.topSellingProducts : [];

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = useMemo(() => {
    if (!q) return products;
    return products.filter((p) =>
      p.name.toLowerCase().includes(q) || (p.categoryName || '').toLowerCase().includes(q)
    );
  }, [products, q]);

  const filteredInvoices = useMemo(() => {
    if (!q) return invoices;
    return invoices.filter((inv) =>
      String(inv.orderId).includes(q) ||
      (inv.customerName || '').toLowerCase().includes(q) ||
      (inv.description || '').toLowerCase().includes(q)
    );
  }, [invoices, q]);

  const totalPayrollPaid = salaries
    .filter((s) => s.status === 'PAID')
    .reduce((acc, s) => acc + Number(s.totalSalary || 0), 0);
  const totalPayrollPending = salaries
    .filter((s) => s.status !== 'PAID')
    .reduce((acc, s) => acc + Number(s.totalSalary || 0), 0);

  const onlineCount = Number(payMap.RAZORPAY || 0) + Number(payMap.UPI || 0);
  const offlineCount = Number(payMap.COD || 0);
  const maxBar = Math.max(1, onlineCount + offlineCount);

  return (
    <div className="min-h-screen flex bg-[#f4f6fb] text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Left Sidebar (matching reference layout) */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 hidden lg:flex flex-col justify-between sticky top-0 h-screen">
        <div className="space-y-6 overflow-y-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F91914] to-[#FFB703] flex items-center justify-center font-black text-white shadow">Z</div>
            <div>
              <span className="font-black text-base block leading-none">{brandConfig.restaurantName} Admin</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Commerce &amp; Kitchen BI</span>
            </div>
          </div>

          {/* Admin Profile Avatar Card */}
          <div className="flex flex-col items-center text-center py-4 border-y border-slate-100 dark:border-slate-800">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#F91914] to-[#ff6b35] text-white font-black text-lg flex items-center justify-center shadow-md mb-2">
              {(user?.fullName || 'A').slice(0, 2).toUpperCase()}
            </div>
            <p className="text-sm font-bold">{user?.fullName || 'Admin'}</p>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Online
            </span>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Dashboard</p>
            <nav className="space-y-1 text-xs font-semibold">
              {[
                { key: 'overview', label: 'Analytics Overview', icon: BarChart3 },
                { key: 'invoices', label: 'Invoices & Orders', icon: FileText },
                { key: 'salary', label: 'Cook Monthly Salary', icon: Wallet },
                { key: 'catalog', label: 'Menu Catalog', icon: Package },
                { key: 'feedback', label: 'Customer Feedback', icon: MessageSquare },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => jumpTo(item.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-colors ${
                      active
                        ? 'bg-sky-50 dark:bg-slate-800 text-sky-600 dark:text-amber-400 font-bold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon size={16} /><span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Staff &amp; Actions</p>
            <nav className="space-y-1 text-xs font-semibold">
              <button onClick={() => { setModalTitle('Add New Product'); setModalType('ADD_PRODUCT'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300"><Plus size={15} /><span>Add Product</span></button>
              <button onClick={() => { setModalTitle('Create Cook Account'); setModalType('CREATE_COOK'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300"><ChefHat size={15} /><span>Create New Cook</span></button>
              <button onClick={() => { setModalTitle('Create New Admin'); setModalType('CREATE_ADMIN'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300"><ShieldPlus size={15} /><span>Create New Admin</span></button>
              <button onClick={() => { setModalTitle('Customer Lookup'); setModalType('VIEW_USER'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300"><Eye size={15} /><span>Lookup User</span></button>
            </nav>
          </div>
        </div>

        <button onClick={logout} className="flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl text-xs font-bold p-2.5 transition-colors">
          <LogOut size={15} /><span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Search, Period, Theme, Profile) */}
        <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-5 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, invoices, or customers..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-sky-400 text-xs outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {PERIODS.map((p) => (
                <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${period === p ? 'bg-[#F91914] text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>{p}</button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle light/dark mode"
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => jumpTo('invoices')}
              title="Active orders"
              className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              <Bell size={16} />
              {pendingCookingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F91914] text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingCookingCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 space-y-6">
          {/* Quick 1-Click Section Tabs (Easy Navigation on All Screens) */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'invoices', label: `Orders (${filteredInvoices.length})` },
              { key: 'salary', label: `Cook Salary (${cooks.length})` },
              { key: 'catalog', label: `Menu (${filteredProducts.length})` },
              { key: 'feedback', label: `Feedback (${ratings.length})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                  activeTab === t.key
                    ? 'bg-[#F91914] text-white border-[#F91914] shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#F91914]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <>
          {/* 4 KPI Cards (matching screenshot style with circular colored icon badges) */}
          <section ref={sectionRefs.overview} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">₹{todayRev.toFixed(0)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Sales Today ({todayOrd} orders)</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-emerald-400/20 text-emerald-500 flex items-center justify-center">
                <Truck size={22} />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{products.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active Menu Items</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center">
                <Zap size={22} />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">₹{totalRev.toFixed(0)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Total Earnings ({totalOrd} orders)</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-rose-400/20 text-rose-500 flex items-center justify-center">
                <ShoppingCart size={22} />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{pendingCookingCount}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active Kitchen Orders</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-sky-400/20 text-sky-500 flex items-center justify-center">
                <Megaphone size={22} />
              </div>
            </div>
          </section>

          {/* Middle 3-Column Row: Order Summary + Sales Overview + Blue Revenue Highlight Card */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Order Summary (Online vs Offline/COD) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold">Order Summary</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Online (Razorpay/UPI) vs Cash on Delivery</p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Online</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> COD</span>
                </div>
              </div>
              <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                {[0.55, 0.8, 0.65, 0.9, 0.72, 1.0].map((mult, idx) => {
                  const hOnline = Math.max(18, Math.round((onlineCount / maxBar) * 110 * mult));
                  const hOffline = Math.max(10, Math.round((offlineCount / maxBar) * 110 * mult));
                  const lbls = ['Razor', 'UPI', 'COD', 'Lunch', 'Dinner', 'Total'];
                  return (
                    <div key={lbls[idx]} className="flex flex-col items-center gap-1.5">
                      <div className="w-4 rounded-full overflow-hidden flex flex-col justify-end bg-slate-100 dark:bg-slate-800 h-32">
                        <div className="w-full bg-blue-600 rounded-t-full" style={{ height: `${hOffline}px` }} />
                        <div className="w-full bg-rose-500" style={{ height: `${hOnline}px` }} />
                      </div>
                      <span className="text-[10px] text-slate-400">{lbls[idx]}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sales Overview (Recent Transactions) */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold mb-3">Sales Overview</h3>
                <div className="space-y-3">
                  {invoices.slice(0, 3).map((inv) => (
                    <div key={inv.orderId} className="flex items-center justify-between text-xs">
                      <div className="min-w-0 pr-2">
                        <p className="font-bold truncate">Order #{inv.orderId} &bull; {inv.customerName}</p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(inv.date).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                        + ₹{Number(inv.amount).toFixed(0)}
                      </span>
                    </div>
                  ))}
                  {invoices.length === 0 && <p className="text-xs text-slate-400">No recent orders yet.</p>}
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Sales</p>
                <p className="text-xl font-black text-sky-600 dark:text-sky-400 mb-2">₹{totalRev.toFixed(2)}</p>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full w-3/4" />
                </div>
              </div>
            </div>

            {/* Blue Revenue Highlight Card (matching screenshot) */}
            <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider opacity-90">Revenue</span>
                <button
                  type="button"
                  onClick={() => jumpTo('invoices')}
                  className="px-3 py-1 rounded-full border border-white/40 text-[11px] font-bold hover:bg-white/15 transition-colors"
                >
                  View
                </button>
              </div>
              <div className="my-3">
                <p className="text-[11px] opacity-80 capitalize">{period} Revenue</p>
                <p className="text-3xl font-black">₹{totalRev.toFixed(0)}</p>
              </div>
              <svg viewBox="0 0 220 80" className="w-full h-24 overflow-visible">
                <path
                  d="M0,65 Q25,20 50,55 T100,40 T150,25 T185,50 T220,15 L220,80 L0,80 Z"
                  fill="rgba(255,255,255,0.22)"
                />
                <path
                  d="M0,65 Q25,20 50,55 T100,40 T150,25 T185,50 T220,15"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </section>

          {/* Existing Deep BI Charts */}
          <AdminCharts report={report} products={products} period={period} />
            </>
          )}

          {activeTab === 'invoices' && (
          /* Bottom Row: Top Products + Invoice List (matching screenshot) */
          <section ref={sectionRefs.invoices} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Top Products */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold mb-4">Top Products</h3>
              <div className="space-y-3.5">
                {topSelling.slice(0, 6).map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold truncate">{idx + 1}. {item.name}</p>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                        <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${Math.min(100, Number(item.quantity) * 15)}%` }} />
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold flex-shrink-0">
                      ₹{Number(item.revenue || 0).toFixed(0)}
                    </span>
                  </div>
                ))}
                {topSelling.length === 0 && <p className="text-xs text-slate-400">No product sales yet.</p>}
              </div>
            </div>

            {/* Invoice List */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold">Invoice List ({filteredInvoices.length})</h3>
                <span className="text-[11px] text-slate-400">Real-time MySQL Orders</span>
              </div>
              <div className="overflow-x-auto max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
                    <tr>
                      <th className="py-2 pr-3">#Invoice</th>
                      <th className="py-2 pr-3">Customer</th>
                      <th className="py-2 pr-3">Description</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.orderId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 pr-3 font-bold">#{inv.orderId}</td>
                        <td className="py-2.5 pr-3 font-semibold">{inv.customerName}</td>
                        <td className="py-2.5 pr-3 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">{inv.description}</td>
                        <td className="py-2.5 pr-3 font-bold">₹{Number(inv.amount).toFixed(2)}</td>
                        <td className="py-2.5 pr-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            inv.kitchenStatus === 'DELIVERED' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : inv.kitchenStatus === 'OUT_FOR_DELIVERY' ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          }`}>
                            {inv.kitchenStatus || 'COOKING'}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-400 whitespace-nowrap">
                          {new Date(inv.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
          )}

          {activeTab === 'salary' && (
          /* Cook Monthly Salary & Payroll Management */
          <section ref={sectionRefs.salary} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <Wallet size={18} className="text-[#F91914]" /> Cook Monthly Salary &amp; Payroll
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage monthly salaries, bonuses, and payouts for all kitchen staff ({cooks.length} cook(s) active).
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  Paid: ₹{totalPayrollPaid.toFixed(0)}
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold">
                  Pending: ₹{totalPayrollPending.toFixed(0)}
                </div>
                <button
                  type="button"
                  onClick={() => { setModalTitle('Create Cook Account'); setModalType('CREATE_COOK'); }}
                  className="px-3.5 py-2 rounded-xl bg-[#F91914] text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90"
                >
                  <ChefHat size={14} /> Add Cook
                </button>
              </div>
            </div>

            {/* Add Monthly Salary Form */}
            <form onSubmit={handleAddSalary} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <select
                required
                value={salaryForm.cookId}
                onChange={(e) => setSalaryForm({ ...salaryForm, cookId: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              >
                <option value="">Select Cook</option>
                {cooks.map((c) => (
                  <option key={c.id} value={c.id}>{c.fullName} (@{c.username})</option>
                ))}
              </select>
              <input
                type="month"
                required
                value={salaryForm.salaryMonth}
                onChange={(e) => setSalaryForm({ ...salaryForm, salaryMonth: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
              <input
                type="number"
                required
                min="1"
                placeholder="Base Salary (₹)"
                value={salaryForm.baseSalary}
                onChange={(e) => setSalaryForm({ ...salaryForm, baseSalary: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
              <input
                type="number"
                min="0"
                placeholder="Bonus (₹)"
                value={salaryForm.bonus}
                onChange={(e) => setSalaryForm({ ...salaryForm, bonus: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
              <input
                type="text"
                placeholder="Notes (optional)"
                value={salaryForm.notes}
                onChange={(e) => setSalaryForm({ ...salaryForm, notes: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
              <button
                type="submit"
                disabled={savingSalary}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold hover:opacity-90 disabled:opacity-50"
              >
                {savingSalary ? 'Saving...' : '+ Add Salary'}
              </button>
            </form>

            {/* Salary Records Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-3">Cook</th>
                    <th className="py-2 pr-3">Month</th>
                    <th className="py-2 pr-3">Base</th>
                    <th className="py-2 pr-3">Bonus</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Notes</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {salaries.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 font-bold">{s.cookName} <span className="text-slate-400 font-normal">(@{s.cookUsername})</span></td>
                      <td className="py-2.5 pr-3 font-mono">{s.salaryMonth}</td>
                      <td className="py-2.5 pr-3">₹{Number(s.baseSalary).toFixed(0)}</td>
                      <td className="py-2.5 pr-3 text-emerald-600 dark:text-emerald-400">+₹{Number(s.bonus).toFixed(0)}</td>
                      <td className="py-2.5 pr-3 font-black">₹{Number(s.totalSalary).toFixed(0)}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === 'PAID' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500 dark:text-slate-400">{s.notes || '—'}</td>
                      <td className="py-2.5 text-right space-x-1.5">
                        {s.status !== 'PAID' && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:opacity-90"
                          >
                            <CheckCircle2 size={12} /> Pay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteSalary(s.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {salaries.length === 0 && (
                    <tr><td colSpan={8} className="py-6 text-center text-slate-400">No monthly salary entries yet. Add one above.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          )}

          {activeTab === 'catalog' && (
          /* Menu Catalog & Image Manager */
          <section ref={sectionRefs.catalog} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-sm font-bold">Menu Catalog &amp; Image Manager ({filteredProducts.length} items)</h2>
              <button onClick={() => { setModalTitle('Add New Product'); setModalType('ADD_PRODUCT'); }} className="px-3.5 py-2 rounded-xl bg-[#F91914] hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5">
                <Plus size={14} /> Add Product
              </button>
            </div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
                  <tr><th className="py-2 pr-3">Dish</th><th className="py-2 pr-3">Category</th><th className="py-2 pr-3">Price</th><th className="py-2 pr-3">Rating</th><th className="py-2 pr-3">Orders</th><th className="py-2 pr-3">Stock</th><th className="py-2 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 flex items-center gap-2.5">
                        <img src={p.imageUrls?.[0] || '/images/food-placeholder.svg'} alt={p.name} className="w-9 h-9 rounded-lg object-cover bg-slate-100 dark:bg-slate-800" />
                        <div>
                          <span className="font-semibold">{p.name}</span>
                          {p.hotItem && (
                            <span className="ml-2 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold">🔥 Hot</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500 dark:text-slate-400">{p.categoryName}</td>
                      <td className="py-2.5 pr-3 font-bold text-amber-600 dark:text-amber-400">₹{Number(p.price).toFixed(2)}</td>
                      <td className="py-2.5 pr-3 text-amber-600 dark:text-amber-400 font-semibold">
                        {p.ratingCount > 0 ? `⭐ ${Number(p.averageRating).toFixed(1)} (${p.ratingCount})` : '—'}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">{p.orderCount || 0}</td>
                      <td className="py-2.5 pr-3">{p.stock}</td>
                      <td className="py-2.5 text-right">
                        <button onClick={() => handleDeleteProduct(p.id)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15" title="Deactivate product"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          )}

          {activeTab === 'feedback' && (
          /* Customer Food Feedback & Star Ratings */
          <section ref={sectionRefs.feedback} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare size={16} className="text-amber-500" />
              <h2 className="text-sm font-bold">Customer Food Feedback &amp; Star Ratings ({ratings.length})</h2>
            </div>
            {ratings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No customer food ratings submitted yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto">
                {ratings.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold truncate">{r.productName}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold flex-shrink-0">
                        <Star size={11} className="fill-amber-400 text-amber-400" /> {r.stars}/5
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">by @{r.username}</p>
                    {r.comment && <p className="text-slate-700 dark:text-slate-300">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
          )}
          <ReservationsManagerPanel />
        </main>
      </div>

      <Modal isOpen={!!modalType} onClose={() => { setModalType(null); setTargetUser(null); }} title={modalTitle}>
        {modalType === 'ADD_PRODUCT' && (
          <AdminProductModal newProduct={newProduct} setNewProduct={setNewProduct} onSubmit={handleAddProduct} />
        )}
        {(modalType === 'CREATE_ADMIN' || modalType === 'CREATE_COOK') && (
          <form onSubmit={handleCreateStaff} className="space-y-3 text-slate-100">
            <input required placeholder="Username" value={newStaff.username} onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs" />
            <input required placeholder="Full Name" value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs" />
            <input required type="email" placeholder="Email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs" />
            <input required type="password" minLength={6} placeholder="Password (min 6 chars)" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs" />
            <button type="submit" disabled={creatingStaff} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F91914] to-[#ff6b35] font-bold text-xs disabled:opacity-50">
              {creatingStaff ? 'Creating...' : modalType === 'CREATE_COOK' ? 'Create Cook Account' : 'Create Admin Account'}
            </button>
          </form>
        )}
        {modalType === 'VIEW_USER' && (
          <div className="space-y-4">
            <form onSubmit={handleFetchUser} className="flex gap-2">
              <input required type="number" placeholder="User ID" value={targetId} onChange={(e) => setTargetId(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#F91914] font-bold text-xs">Search</button>
            </form>
            {targetUser && (
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1 text-xs">
                <p><span className="text-slate-400">ID:</span> #{targetUser.id}</p>
                <p><span className="text-slate-400">Username:</span> {targetUser.username}</p>
                <p><span className="text-slate-400">Full Name:</span> {targetUser.fullName}</p>
                <p><span className="text-slate-400">Email:</span> {targetUser.email}</p>
                <p><span className="text-slate-400">Role:</span> <span className="font-bold text-amber-400">{targetUser.role}</span></p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
