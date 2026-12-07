import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/common/Navbar';
import { brandConfig } from '../../config/brand.config';
import { ShoppingBag, Star, Clock, Flame, Award, Heart } from 'lucide-react';

const UserHomePage = () => {
  const { user } = useAuth();

  const mockCategories = [
    { id: 1, name: "Artisan Pizzas", count: "12 Items", emoji: "🍕" },
    { id: 2, name: "Gourmet Burgers", count: "8 Items", emoji: "🍔" },
    { id: 3, name: "Crispy Appetizers", count: "14 Items", emoji: "🍟" },
    { id: 4, name: "Refreshing Beverages", count: "9 Items", emoji: "🥤" },
  ];

  return (
    <div className="min-h-screen bg-[#120306] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Hero Welcome Banner */}
        <section className="glass-panel-glow rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-brandRed/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warmOrange/20 border border-warmOrange/40 text-warmOrange text-xs font-semibold uppercase tracking-wider mb-4">
              <Flame size={14} />
              Hot & Fresh Specials Today
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Welcome, <span className="text-warmOrange">{user?.fullName || user?.username}</span>!
            </h1>
            <p className="mt-4 text-gray-300 text-base sm:text-lg leading-relaxed">
              Explore our chef-curated selection of wood-fired pizzas, smash burgers, and signature sides made ready in under 30 minutes.
            </p>

            <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium text-gray-300">
              <div className="flex items-center gap-1.5 bg-black/40 px-3 py-2 rounded-xl border border-white/10">
                <Clock size={16} className="text-warmOrange" />
                <span>30 Min Express Delivery</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 px-3 py-2 rounded-xl border border-white/10">
                <Award size={16} className="text-accentGold" />
                <span>Award Winning Flavors</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 px-3 py-2 rounded-xl border border-white/10">
                <Heart size={16} className="text-brandRed" />
                <span>100% Satisfaction Guarantee</span>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Categories */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-white">Explore Menu Categories</h2>
            <span className="text-xs text-warmOrange font-semibold uppercase tracking-wider">White-Label Ready</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mockCategories.map((cat) => (
              <div
                key={cat.id}
                className="glass-panel p-6 rounded-2xl hover:border-warmOrange/50 transition-all cursor-pointer group hover:-translate-y-1"
              >
                <div className="text-4xl mb-3">{cat.emoji}</div>
                <h3 className="font-bold text-lg text-white group-hover:text-warmOrange transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{cat.count}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default UserHomePage;
