import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi, getAuthToken } from '../utils/api';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
} from '../utils/formatters';
import { useStore } from './StoreContext';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'aquamart_cart_v1';

const readGuestCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const { user, authLoading, showNotification } = useStore();
  const [cartItems, setCartItems] = useState(readGuestCart);
  const [cartLoading, setCartLoading] = useState(false);

  // Sync guest cart to server on login, or load server cart when authenticated
  useEffect(() => {
    if (authLoading) return;

    let active = true;

    const syncCart = async () => {
      if (!user || !getAuthToken()) {
        if (active) setCartItems(readGuestCart());
        return;
      }

      setCartLoading(true);
      try {
        const guestItems = readGuestCart();
        if (guestItems.length > 0) {
          for (const item of guestItems) {
            try {
              await cartApi.add(item.id, item.quantity);
            } catch {
              // Ignore items that are out of stock or invalid
            }
          }
          localStorage.removeItem(CART_STORAGE_KEY);
        }

        const res = await cartApi.get();
        if (active) setCartItems(res.items || []);
      } catch {
        // Fallback silently if offline
      } finally {
        if (active) setCartLoading(false);
      }
    };

    syncCart();
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  // Persist guest cart in localStorage when unauthenticated
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems, user]);

  const addToCart = async (product, quantity = 1) => {
    if (!product || product.status !== 'Active' || product.stock <= 0) {
      return false;
    }

    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    if (user && getAuthToken()) {
      try {
        const res = await cartApi.add(product.id, qtyToAdd);
        setCartItems(res.items || []);
        return true;
      } catch (err) {
        showNotification(err.message || 'Could not add item to cart', 'info');
        return false;
      }
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const updatedQty = Math.min(product.stock, existing.quantity + qtyToAdd);
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                price: product.price,
                stock: product.stock,
                image: product.image,
                name: product.name,
                unit: product.unit,
                quantity: updatedQty,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          image: product.image,
          price: product.price,
          unit: product.unit || 'per kg',
          stock: product.stock,
          quantity: Math.min(product.stock, qtyToAdd),
        },
      ];
    });

    return true;
  };

  const updateQuantity = async (productId, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (Number.isNaN(qty) || qty <= 0) {
      return removeFromCart(productId);
    }

    if (user && getAuthToken()) {
      try {
        const res = await cartApi.updateItem(productId, qty);
        setCartItems(res.items || []);
      } catch (err) {
        showNotification(err.message || 'Could not update cart', 'info');
      }
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const maxStock = item.stock || 99;
        return { ...item, quantity: Math.min(maxStock, Math.max(1, qty)) };
      })
    );
  };

  const incrementQuantity = async (productId) => {
    const target = cartItems.find((i) => i.id === productId);
    if (!target) return;
    await updateQuantity(productId, target.quantity + 1);
  };

  const decrementQuantity = async (productId) => {
    const target = cartItems.find((i) => i.id === productId);
    if (!target) return;
    await updateQuantity(productId, target.quantity - 1);
  };

  const removeFromCart = async (productId) => {
    if (user && getAuthToken()) {
      try {
        const res = await cartApi.removeItem(productId);
        setCartItems(res.items || []);
      } catch (err) {
        showNotification(err.message || 'Could not remove item', 'info');
      }
      return;
    }

    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = async () => {
    if (user && getAuthToken()) {
      try {
        await cartApi.clear();
      } catch {
        // Ignore clear error after checkout
      }
    }
    localStorage.removeItem(CART_STORAGE_KEY);
    setCartItems([]);
  };

  const summary = useMemo(() => {
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const deliveryFee =
      subtotal === 0
        ? 0
        : subtotal >= FREE_DELIVERY_THRESHOLD
          ? 0
          : STANDARD_DELIVERY_FEE;
    const total = subtotal + deliveryFee;

    return {
      itemCount,
      uniqueCount: cartItems.length,
      subtotal,
      deliveryFee,
      total,
    };
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        addToCart,
        updateQuantity,
        incrementQuantity,
        decrementQuantity,
        removeFromCart,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
