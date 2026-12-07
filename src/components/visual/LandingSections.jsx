import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { brandConfig } from '../../config/brand.config';
import './LandingSections.css';

const FEATURE_CARDS = [
  { img: '/images/products/pizza-1.webp', item: brandConfig.items[1] },
  { img: '/images/products/burger-1.webp', item: brandConfig.items[0] },
  { img: '/images/products/biryani-1.webp', item: brandConfig.items[2] },
];

const BURGER_LINEUP = [
  {
    name: 'Classic Cheese Burger',
    desc: 'Juicy grilled patty with melted cheddar, crisp lettuce & signature house sauce.',
    price: '₹149',
    img: '/images/products/burger-1.webp',
  },
  {
    name: 'Double Patty Beast',
    desc: 'Two seared patties stacked with double cheddar and caramelized onions.',
    price: '₹229',
    img: '/images/products/burger-2.webp',
  },
  {
    name: 'Smoky BBQ Smash',
    desc: 'Crispy smashed patty glazed in smoky hickory BBQ sauce & melted cheese.',
    price: '₹199',
    img: '/images/products/burger-6.webp',
  },
  {
    name: 'Truffle Mushroom Swiss',
    desc: 'Sautéed garlic mushrooms and melted Swiss cheese on a toasted brioche bun.',
    price: '₹239',
    img: '/images/products/burger-8.webp',
  },
];

export const LandingSections = ({ onOrderClick }) => {
  const pizzaStageRef = useRef(null);
  const lastSliceRef = useRef(null);

  const { scrollYProgress: pizzaScroll } = useScroll({
    target: pizzaStageRef,
    offset: ['start end', 'end start'],
  });
  const pSmooth = useSpring(pizzaScroll, { stiffness: 90, damping: 22 });

  const { scrollYProgress: sliceScroll } = useScroll({
    target: lastSliceRef,
    offset: ['start end', 'end start'],
  });
  const sSmooth = useSpring(sliceScroll, { stiffness: 90, damping: 22 });

  // 3D scroll-driven transforms matching the Pizza Disco video
  const pizzaRotate = useTransform(pSmooth, [0, 1], [-18, 28]);
  const pizzaScale = useTransform(pSmooth, [0, 0.5, 1], [0.85, 1.06, 0.92]);
  const tomatoParallaxY = useTransform(pSmooth, [0, 1], [55, -75]);
  const cheeseParallaxY = useTransform(pSmooth, [0, 1], [-45, 65]);

  const boxLidRotateX = useTransform(sSmooth, [0.1, 0.55], [58, 0]);
  const sliceRiseY = useTransform(sSmooth, [0.1, 0.6], [40, -18]);

  return (
    <div className="ls-wrapper">
      {/* ── Pizza Video Band 1: GOOD TIMES. GREAT PIZZA. + THE CHEESE SHOW ── */}
      <section ref={pizzaStageRef} className="ls-cheese-show" id="cheese-show">
        <motion.img
          src="/images/ingredients/tomato.png"
          alt=""
          className="ls-cs-float ls-cs-tomato"
          style={{ y: tomatoParallaxY }}
          aria-hidden="true"
        />
        <motion.img
          src="/images/ingredients/cheese.png"
          alt=""
          className="ls-cs-float ls-cs-cheese"
          style={{ y: cheeseParallaxY }}
          aria-hidden="true"
        />

        <div className="ls-section-inner">
          {/* Curved Pizza Disco Header */}
          <div className="ls-pd-arc-wrap" aria-label="Good Times. Great Pizza.">
            <svg viewBox="0 0 900 180" className="ls-pd-arc-svg">
              <defs>
                <path id="pizzaDiscoArc" d="M 90,170 A 380,220 0 0,1 810,170" />
              </defs>
              <text className="ls-pd-arc-text">
                <textPath href="#pizzaDiscoArc" startOffset="50%" textAnchor="middle">
                  GOOD TIMES. GREAT PIZZA.
                </textPath>
              </text>
            </svg>
          </div>

          <div className="ls-cs-top">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55 }}
              className="ls-cs-copy"
            >
              <span className="ls-cs-pill">04 &bull; THE PARTY STARTS</span>
              <h2 className="ls-cs-title">
                THE
                <br />
                CHEESE
                <br />
                SHOW
              </h2>
              <p className="ls-cs-sub">
                Stretchy mozzarella, aged cheddar pulls, and smoky flat-top patties made fresh to order.
              </p>
              <button type="button" onClick={onOrderClick} className="ls-cs-btn">
                Order Hot Now
              </button>
            </motion.div>

            {/* 3D Scroll-Rotating Pizza Centerpiece */}
            <motion.div
              className="ls-cs-hero-dish"
              onClick={onOrderClick}
              style={{
                rotate: pizzaRotate,
                scale: pizzaScale,
                transformPerspective: 900,
              }}
            >
              <div className="ls-cs-plate" />
              <img
                src="/images/products/pizza-1.webp"
                alt="Hot Cheesy Wood-Fired Pizza"
                className="ls-cs-pizza-img"
              />
            </motion.div>
          </div>

          <div className="ls-cards-grid">
            {FEATURE_CARDS.map((card, i) => (
              <motion.div
                key={card.item.name}
                className="ls-food-card"
                onClick={onOrderClick}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div className="ls-food-card-img-wrap">
                  <img src={card.img} alt={card.item.name} loading="lazy" />
                </div>
                <div className="ls-food-card-body">
                  <h3>{card.item.name}</h3>
                  <p className="ls-food-note">{card.item.note}</p>
                  <div className="ls-food-card-footer">
                    <span className="ls-food-price">{card.item.price}</span>
                    <span className="ls-food-order-btn">Order</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pizza Video Band 2: THE LAST SLICE (3D Pizza Box Reveal + Smash Burgers) ── */}
      <section ref={lastSliceRef} className="ls-last-slice" id="menu-preview">
        <div className="ls-section-inner">
          <div className="ls-last-slice-hero">
            <div className="ls-showcase-header">
              <div>
                <span className="ls-eyebrow">05 &bull; THE LAST SLICE</span>
                <h2 className="ls-heading">
                  THE LAST SLICE
                  <br />
                  &amp; SMASH BURGERS
                </h2>
              </div>
              <button type="button" onClick={onOrderClick} className="ls-cta-btn">
                Sign In for 290+ Dishes
              </button>
            </div>

            {/* 3D Scroll-Opening Pizza Box Reveal */}
            <motion.div
              className="ls-3d-box-reveal"
              style={{ y: sliceRiseY }}
              onClick={onOrderClick}
            >
              <motion.div
                className="ls-3d-box-card"
                style={{
                  transformPerspective: 900,
                  rotateX: boxLidRotateX,
                }}
              >
                <img src="/images/products/pizza-2.webp" alt="Hot Pizza Slice" />
                <div className="ls-3d-box-badge">
                  <span>ZAIKA SPECIAL</span>
                  <strong>&#8377;129</strong>
                </div>
              </motion.div>
            </motion.div>
          </div>

          <div className="ls-burger-grid">
            {BURGER_LINEUP.map((b, i) => (
              <motion.div
                key={b.name}
                className="ls-burger-card"
                onClick={onOrderClick}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                <div className="ls-burger-img-wrap">
                  <img src={b.img} alt={b.name} loading="lazy" className="ls-burger-img" />
                </div>
                <div className="ls-burger-card-body">
                  <h4>{b.name}</h4>
                  <p>{b.desc}</p>
                  <div className="ls-burger-card-footer">
                    <span className="ls-burger-price">{b.price}</span>
                    <span className="ls-burger-cta">Order Now &rarr;</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pizza Video Band 3: ONE MORE SLICE? ALWAYS... (Checkerboard + Orange Sunburst) ── */}
      <section className="ls-one-more" id="one-more">
        <div className="ls-checker ls-checker-left" aria-hidden="true" />
        <div className="ls-checker ls-checker-right" aria-hidden="true" />
        <div className="ls-sunburst" aria-hidden="true" />

        <div className="ls-one-more-inner">
          <span className="ls-om-pill">USE CODE ZAIKA50 &bull; 50% OFF</span>
          <h2 className="ls-om-title">
            ONE MORE SLICE?
            <br />
            ALWAYS...
          </h2>

          <div className="ls-om-cards">
            {[
              { tag: '30 MIN', title: 'Express Delivery', sub: 'Piping hot to your door' },
              { tag: 'ZAIKA50', title: 'Up to 50% Off', sub: 'Choose 10%, 25% or 50% coupons' },
              { tag: '₹499+', title: 'Free Delivery', sub: 'Zero shipping fee above ₹499' },
            ].map((item) => (
              <div key={item.tag} className="ls-om-card">
                <span className="ls-om-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.sub}</p>
              </div>
            ))}
          </div>

          <button type="button" onClick={onOrderClick} className="ls-om-cta">
            Sign In &amp; Order Now
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingSections;
