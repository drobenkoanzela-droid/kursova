import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();

  const storageKey = user ? `wishlist_${user._id || user.email}` : null;

  const [items, setItems] = useState(() => {
    if (!user) return [];
    try {
      const key = `wishlist_${user._id || user.email}`;
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  });

  // Reload wishlist when user changes (login/logout)
  useEffect(() => {
    if (user) {
      const key = `wishlist_${user._id || user.email}`;
      try {
        setItems(JSON.parse(localStorage.getItem(key)) || []);
      } catch {
        setItems([]);
      }
    } else {
      setItems([]);
    }
  }, [user?._id || user?.email]);

  // Persist to localStorage
  useEffect(() => {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, storageKey]);

  const isWished = (productId) => items.some((i) => i._id === productId);

  const toggleWishlist = (product) => {
    setItems((prev) =>
      prev.some((i) => i._id === product._id)
        ? prev.filter((i) => i._id !== product._id)
        : [...prev, product]
    );
  };

  const removeFromWishlist = (productId) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  };

  const clearWishlist = () => setItems([]);

  return (
    <WishlistContext.Provider value={{ items, isWished, toggleWishlist, removeFromWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
