import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Star, Clock, Plus, Minus, MapPin, CheckCircle2, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR } from '../../utils/formatPrice';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/zaika/Navbar';
import CartDrawer from './CartDrawer';
import ZaikaAuthModal from '../auth/components/ZaikaAuthModal';

export const ProductDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [activeImg, setActiveImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product-detail', slug],
    queryFn: async () => (await api.get(`/api/products/${slug}`)).data?.data,
  });

  const { data: related } = useQuery({
    queryKey: ['product-related', slug],
    enabled: !!product,
    queryFn: async () => (await api.get(`/api/products/${slug}/related`)).data?.data,
  });

  const { data: reviewsPage } = useQuery({
    queryKey: ['product-reviews', product?.id],
    enabled: !!product?.id,
    queryFn: async () => (await api.get(`/api/products/${product.id}/reviews`)).data?.data,
  });

  const { data: cartData } = useQuery({
    queryKey: ['catalog-cart'],
    queryFn: async () => (await api.get('/api/cart')).data?.data,
  });

  useEffect(() => {
    if (product?.variants?.length && !selectedVariant) {
      const def = product.variants.find((v) => v.isDefault) || product.variants[0];
      setSelectedVariant(def.id);
    }
  }, [product, selectedVariant]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-28 text-white">
        <Navbar />
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="zaika-card h-[480px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-32 text-center text-white">
        <Navbar />
        <h1 className="font-display text-4xl font-bold">Dish not found</h1>
        <p className="mt-3 font-body text-sm text-[#A1A1A1]">
          The dish you are looking for is not on today’s menu.
        </p>
        <Link to="/menu" className="zaika-pill-btn mt-6 px-6 py-3 text-sm">
          <span>Back to menu</span>
          <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
        </Link>
      </div>
    );
  }

  const variantObj = product.variants?.find((v) => v.id === selectedVariant);
  const addonObjs = (product.addons || []).filter((a) => selectedAddons.includes(a.id));
  const unitPrice =
    Number(product.price) +
    Number(variantObj?.priceDelta || 0) +
    addonObjs.reduce((s, a) => s + Number(a.price), 0);
  const runningTotal = unitPrice * qty;

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddToCart = async () => {
    try {
      await api.post('/api/cart/items', {
        productId: product.id,
        variantId: selectedVariant,
        addonIds: selectedAddons,
        quantity: qty,
      });
      queryClient.invalidateQueries({ queryKey: ['catalog-cart'] });
      setCartOpen(true);
      toast.success(`Added ${product.name} to cart`);
    } catch (err) {
      toast.error(err.customMessage || 'Could not add to cart');
    }
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    try {
      const res = await api.get(`/api/delivery/check?pincode=${encodeURIComponent(pincode)}`);
      setDeliveryInfo(res.data?.data);
    } catch (err) {
      toast.error(err.customMessage || 'Enter a 6-digit pincode');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/products/${product.id}/reviews`, reviewForm);
      queryClient.invalidateQueries({ queryKey: ['product-reviews', product.id] });
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review published.');
    } catch (err) {
      toast.error(err.customMessage || 'Only verified buyers can review');
    }
  };

  const primaryImg = product.images?.[activeImg]?.imageUrl || '/images/hero/pizza.png';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: primaryImg,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.ratingAvg,
      reviewCount: product.ratingCount,
    },
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-28 text-white">
      <Helmet>
        <title>{product.name} | Zaika</title>
        <meta name="description" content={product.shortDescriptor} />
        <meta property="og:title" content={`${product.name} — Zaika`} />
        <meta property="og:description" content={product.shortDescriptor} />
        <meta property="og:image" content={primaryImg} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <Navbar
        cartCount={cartData?.totalItems || 0}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-[1280px] px-5 pt-6 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 font-body text-xs text-[#A1A1A1]">
          <Link to="/" className="hover:text-white">Home</Link> /{' '}
          <Link to="/menu" className="hover:text-white">Menu</Link> /{' '}
          <span className="text-white">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="zaika-card aspect-square overflow-hidden">
              <img
                src={primaryImg}
                alt={product.images?.[activeImg]?.altText || product.name}
                width={640}
                height={640}
                className="h-full w-full object-cover transition-transform duration-300 ease-zaika hover:scale-105"
              />
            </div>
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {(product.images || []).map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border ${
                    i === activeImg ? 'border-[#F26B0F]' : 'border-white/[0.08]'
                  }`}
                >
                  <img src={img.imageUrl} alt={img.altText} width={80} height={80} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info & Configurator */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 font-body text-xs text-[#A1A1A1]">
              <span className="text-[#F26B0F]">{product.category?.name}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" strokeWidth={1.5} /> {product.prepTimeMin} mins
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-[#F26B0F] text-[#F26B0F]" strokeWidth={1.5} />
                {product.ratingAvg} ({product.ratingCount} reviews)
              </span>
            </div>

            <h1 className="mt-2 font-display text-4xl font-bold">{product.name}</h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="tabular-nums font-display text-3xl font-bold text-[#F26B0F]">
                {formatINR(unitPrice)}
              </span>
              {product.compareAtPrice && (
                <span className="tabular-nums font-body text-base text-[#A1A1A1] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>

            <p className="mt-4 font-body text-sm leading-relaxed text-[#A1A1A1]">{product.description}</p>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="mt-6">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">Size / Option</h2>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v.id)}
                      className={`h-10 rounded-pill px-4 font-body text-xs font-semibold ${
                        selectedVariant === v.id
                          ? 'bg-[#F26B0F] text-black'
                          : 'border border-white/[0.08] bg-[#141414] text-white'
                      }`}
                    >
                      {v.name} {Number(v.priceDelta) > 0 && `(+${formatINR(v.priceDelta)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add-ons */}
            {product.addons?.length > 0 && (
              <div className="mt-6">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">Add-ons</h2>
                <div className="mt-2.5 space-y-2">
                  {product.addons.map((a) => (
                    <label
                      key={a.id}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-[#141414] px-4 py-2.5 font-body text-xs"
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={selectedAddons.includes(a.id)}
                          onChange={() => toggleAddon(a.id)}
                          className="h-4 w-4 accent-[#F26B0F]"
                        />
                        {a.name}
                      </span>
                      <span className="tabular-nums text-[#F26B0F]">+{formatINR(a.price)}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Stepper + Add to Cart */}
            <div className="mt-7 hidden items-center gap-4 md:flex">
              <div className="flex h-12 items-center gap-3 rounded-pill border border-white/[0.08] bg-[#141414] px-3">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="tabular-nums min-w-[24px] text-center font-body text-sm font-bold">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Increase">
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
              <button type="button" onClick={handleAddToCart} className="zaika-pill-btn h-12 flex-1 justify-between px-6 text-sm">
                <span>Add to cart · <span className="tabular-nums">{formatINR(runningTotal)}</span></span>
                <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
              </button>
            </div>

            {/* Pincode Delivery Check */}
            <form onSubmit={handleCheckPincode} className="mt-6 flex gap-2">
              <div className="relative flex-1">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1A1]" strokeWidth={1.5} />
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Check delivery pincode (e.g. 560038)"
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#141414] pl-10 pr-4 font-body text-xs text-white"
                />
              </div>
              <button type="submit" className="h-11 rounded-xl border border-white/[0.08] bg-[#141414] px-4 font-body text-xs font-semibold hover:border-[#F26B0F]">
                Check
              </button>
            </form>
            {deliveryInfo && (
              <p className="mt-2 font-body text-xs text-[#F26B0F]">{deliveryInfo.message}</p>
            )}

            {/* Ingredients, Allergens & Nutrition */}
            <div className="zaika-card mt-8 p-5 space-y-3 font-body text-xs">
              <div><span className="text-white font-semibold">Ingredients:</span> <span className="text-[#A1A1A1]">{product.ingredients}</span></div>
              <div><span className="text-white font-semibold">Allergens:</span> <span className="text-[#A1A1A1]">{product.allergens}</span></div>
              <div className="grid grid-cols-4 gap-2 border-t border-white/[0.08] pt-3 text-center">
                <div><div className="tabular-nums font-bold text-white">{product.calories}</div><div className="text-[#A1A1A1]">kcal</div></div>
                <div><div className="tabular-nums font-bold text-white">{product.proteinG}g</div><div className="text-[#A1A1A1]">Protein</div></div>
                <div><div className="tabular-nums font-bold text-white">{product.carbsG}g</div><div className="text-[#A1A1A1]">Carbs</div></div>
                <div><div className="tabular-nums font-bold text-white">{product.fatG}g</div><div className="text-[#A1A1A1]">Fat</div></div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="font-display text-3xl font-bold">Guest reviews</h2>
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = product.ratingBreakdown?.[star] || 0;
                const pct = product.ratingCount ? Math.round((count / product.ratingCount) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 font-body text-xs">
                    <span className="w-8">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full bg-[#F26B0F]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="tabular-nums w-8 text-right text-[#A1A1A1]">{count}</span>
                  </div>
                );
              })}

              {isAuthenticated && (
                <form onSubmit={handleReviewSubmit} className="zaika-card mt-6 space-y-3 p-4">
                  <h3 className="font-display text-base font-bold">Write a review</h3>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Headline"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Share your thoughts..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] p-3 text-xs"
                  />
                  <button type="submit" className="h-10 w-full rounded-pill bg-[#F26B0F] font-body text-xs font-semibold text-black">
                    Submit review
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-4 lg:col-span-8">
              {(reviewsPage?.content || []).length === 0 ? (
                <p className="font-body text-sm text-[#A1A1A1]">No written reviews yet.</p>
              ) : (
                reviewsPage.content.map((rev) => (
                  <article key={rev.id} className="zaika-card p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold">{rev.title}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 font-body text-[11px] text-[#F26B0F]">
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Verified purchase
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-body text-xs text-[#A1A1A1]">{rev.comment}</p>
                    <div className="mt-3 font-body text-[11px] text-white/70">
                      {rev.authorName} · {rev.rating}★
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related */}
        {related?.youMayAlsoLike?.length > 0 && (
          <section className="mt-16 border-t border-white/[0.08] pt-12">
            <h2 className="font-display text-3xl font-bold">You may also like</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.youMayAlsoLike.map((item) => (
                <Link key={item.id} to={`/menu/${item.slug}`} className="zaika-card overflow-hidden p-4">
                  <img src={item.primaryImageUrl} alt={item.name} width={280} height={220} className="h-44 w-full rounded-xl object-cover" />
                  <h3 className="mt-3 font-display text-lg font-bold">{item.name}</h3>
                  <span className="tabular-nums font-body text-sm text-[#F26B0F]">{formatINR(item.price)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-white/[0.08] bg-[#0A0A0A] px-5 py-3 md:hidden">
        <div>
          <div className="font-body text-[11px] text-[#A1A1A1]">Total</div>
          <div className="tabular-nums font-display text-xl font-bold text-[#F26B0F]">{formatINR(runningTotal)}</div>
        </div>
        <button type="button" onClick={handleAddToCart} className="zaika-pill-btn h-11 px-6 text-xs">
          <span>Add to cart</span>
          <span className="arrow-circle"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span>
        </button>
      </div>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <ZaikaAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

export default ProductDetailPage;
