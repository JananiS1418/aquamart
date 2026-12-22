import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  adminApi,
  authApi,
  categoryApi,
  getAuthToken,
  orderApi,
  productApi,
  setAuthToken,
} from '../utils/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    activeCategories: 0,
  });
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = 'success') => {
    const id = Date.now();
    setNotification({ id, message, type });
    setTimeout(() => {
      setNotification((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const fetchCatalog = useCallback(async (currentUser) => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const isAdmin = currentUser?.role === 'Admin';
      const [prodRes, catRes] = await Promise.all([
        productApi.list({
          limit: 50,
          status: isAdmin ? 'all' : 'Active',
        }),
        categoryApi.list(isAdmin),
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      setCatalogError(err.message || 'Unable to load seafood catalog from server.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const refreshMyOrders = useCallback(async () => {
    if (!getAuthToken()) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const res = await orderApi.myOrders();
      setOrders(res.orders || []);
    } catch (err) {
      setOrdersError(err.message || 'Failed to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!getAuthToken()) return;
    setAdminLoading(true);
    setAdminError('');
    try {
      const [dashRes, ordersRes, paymentsRes] = await Promise.all([
        adminApi.dashboard(),
        adminApi.orders({ limit: 50 }),
        adminApi.payments(),
      ]);
      setDashboardStats(
        dashRes.stats || {
          totalOrders: 0,
          totalRevenue: 0,
          totalProducts: 0,
          activeCategories: 0,
        }
      );
      setOrders(ordersRes.orders || []);
      setPayments(paymentsRes.payments || []);
    } catch (err) {
      setAdminError(err.message || 'Failed to load admin data.');
    } finally {
      setAdminLoading(false);
    }
  }, []);

  // Verify existing JWT session on initial mount, then load catalog
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      let currentUser = null;
      const token = getAuthToken();

      if (token) {
        try {
          const meRes = await authApi.getMe();
          currentUser = meRes.user;
          if (active) setUser(currentUser);
        } catch {
          setAuthToken('');
          if (active) setUser(null);
        }
      }

      if (active) {
        setAuthLoading(false);
        await fetchCatalog(currentUser);
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [fetchCatalog]);

  // --- Auth Actions ---
  const login = async ({ email, password }) => {
    const res = await authApi.login({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    showNotification(`Signed in as ${res.user.name}`);
    await fetchCatalog(res.user);
    return res.user;
  };

  const register = async ({ name, email, password }) => {
    const res = await authApi.register({ name, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    showNotification(`Welcome to AquaMart, ${res.user.name}`);
    await fetchCatalog(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout network error on stateless JWT clear
    }
    setAuthToken('');
    setUser(null);
    setOrders([]);
    setPayments([]);
    showNotification('Signed out', 'info');
    await fetchCatalog(null);
  };

  // --- Product CRUD (Admin) ---
  const addProduct = async (productData) => {
    const res = await productApi.create(productData);
    setProducts((prev) => [res.product, ...prev]);
    showNotification(`Added "${res.product.name}" to catalog`);
    return res.product;
  };

  const updateProduct = async (id, updates) => {
    const res = await productApi.update(id, updates);
    setProducts((prev) => prev.map((p) => (p.id === id ? res.product : p)));
    showNotification('Product updated successfully');
    return res.product;
  };

  const deleteProduct = async (id) => {
    await productApi.remove(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showNotification('Product deleted', 'info');
  };

  // --- Category CRUD (Admin) ---
  const addCategory = async (categoryData) => {
    const res = await categoryApi.create(categoryData);
    setCategories((prev) => [res.category, ...prev]);
    showNotification(`Category "${res.category.name}" added`);
    return res.category;
  };

  const updateCategory = async (id, updates) => {
    const oldCat = categories.find((c) => c.id === id);
    const res = await categoryApi.update(id, updates);
    setCategories((prev) => prev.map((c) => (c.id === id ? res.category : c)));
    if (oldCat && updates.name && updates.name !== oldCat.name) {
      setProducts((prev) =>
        prev.map((p) =>
          p.category === oldCat.name ? { ...p, category: res.category.name } : p
        )
      );
    }
    showNotification('Category updated successfully');
    return res.category;
  };

  const deleteCategory = async (id) => {
    await categoryApi.remove(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showNotification('Category removed', 'info');
  };

  // --- Orders & Admin Status Updates ---
  const placeOrder = async (orderPayload) => {
    const res = await orderApi.create(orderPayload);
    setOrders((prev) => [res.order, ...prev]);
    await fetchCatalog(user);
    return res.order;
  };

  const updateOrderStatus = async (orderId, orderStatus) => {
    const res = await adminApi.updateOrderStatus(orderId, orderStatus);
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? res.order : ord))
    );
    showNotification(`Order status updated to ${orderStatus}`);
    return res.order;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        payments,
        dashboardStats,
        user,
        authLoading,
        catalogLoading,
        catalogError,
        ordersLoading,
        ordersError,
        adminLoading,
        adminError,
        fetchCatalog,
        refreshMyOrders,
        refreshAdminData,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        placeOrder,
        updateOrderStatus,
        login,
        register,
        logout,
        notification,
        showNotification,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
