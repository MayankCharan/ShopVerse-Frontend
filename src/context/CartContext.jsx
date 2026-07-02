import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart(null);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      setCartLoading(true);
      const { data } = await api.get("/cart");
      setCart(data.cart);
    } catch (error) {
      setCart(null);
    } finally {
      setCartLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const { data } = await api.post("/cart", { productId, quantity });
      setCart(data.cart);
      toast.success("Added to cart");
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to add to cart";
      toast.error(msg);
      return { success: false };
    }
  };

  const updateCartItem = async (productId, quantity) => {
    // 1. INSTANT UI UPDATE (Optimistic)
    if (cart) {
      const updatedItems =
        quantity <= 0
          ? cart.items.filter((item) => item.product.toString() !== productId)
          : cart.items.map((item) =>
              item.product.toString() === productId
                ? { ...item, quantity }
                : item,
            );
      setCart((prev) => ({ ...prev, items: updatedItems }));
    }

    // 2. SAVE IN BACKGROUND
    try {
      const { data } = await api.put("/cart", { productId, quantity });
      setCart(data.cart); // Sync final state with server
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update cart");
      fetchCart(); // Revert to real state if it failed
    }
  };

  const removeCartItem = async (productId) => {
    // 1. INSTANT UI UPDATE
    if (cart) {
      setCart((prev) => ({
        ...prev,
        items: prev.items.filter(
          (item) => item.product.toString() !== productId,
        ),
      }));
    }

    // 2. DELETE IN BACKGROUND
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data.cart);
    } catch (error) {
      toast.error("Failed to remove item");
      fetchCart(); // Revert
    }
  };
  const clearCart = async () => {
    try {
      await api.delete("/cart");
      setCart(null);
    } catch (error) {
      // Cart might already be empty
      setCart(null);
    }
  };

  const getCartTotal = () => {
    if (!cart || !cart.items)
      return { itemsPrice: 0, shippingPrice: 0, totalPrice: 0, totalItems: 0 };

    let itemsPrice = 0;
    let totalItems = 0;

    cart.items.forEach((item) => {
      if (item.product) {
        itemsPrice += item.product.price * item.quantity;
        totalItems += item.quantity;
      }
    });

    // SYNCED WITH BACKEND: >= 500 for free shipping, 50 rupees otherwise
    const shippingPrice = itemsPrice >= 500 ? 0 : 50;
    const totalPrice = itemsPrice + shippingPrice;

    return { itemsPrice, shippingPrice, totalPrice, totalItems };
  };

  const value = {
    cart,
    cartLoading,
    fetchCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    getCartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
