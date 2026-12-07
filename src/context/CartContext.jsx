import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCartCount = useCallback(async () => {
    try {
      const res = await api.get('/api/legacy/cart/count');
      if (res.data?.success) {
        setCartCount(res.data.data || 0);
      }
    } catch {
      // Ignored if user not logged in yet
    }
  }, []);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/legacy/cart');
      if (res.data?.success) {
        setCart(res.data.data);
        setCartCount(res.data.data?.totalProducts || 0);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = async (productId) => {
    try {
      const res = await api.post('/api/legacy/cart/add', { productId });
      if (res.data?.success) {
        toast.success('Added to your cart!');
        fetchCartCount();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart');
      throw err;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      await api.put('/api/legacy/cart/update', { productId, quantity });
      fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await api.delete(`/api/legacy/cart/remove?productId=${productId}`);
      toast.success('Item removed');
      fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  return (
    <CartContext.Provider
      value={{
        cartCount,
        cart,
        loading,
        fetchCart,
        fetchCartCount,
        addToCart,
        updateQuantity,
        removeFromCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
