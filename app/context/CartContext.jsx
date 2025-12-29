"use client";
import React, { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // تحميل السلة من localStorage
  const clearCart = () => {
    setCartItems([]); // مسح جميع العناصر من السلة
  };

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  // حفظ السلة في localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // حساب عدد العناصر
  const getCartItemCount = () =>
    cartItems.reduce((total, item) => total + item.quantity, 0);

  // ✅ إضافة عنصر مع حفظ السعر الكلي
  const addToCart = (meal, addons = []) => {
    // التأكد من تحويل كل سعر إلى رقم صالح
    const addonsWithNumbers = addons.map((a) => ({
      ...a,
      price: Number(a.price) || 0,
    }));

    const addonsTotal = addonsWithNumbers.reduce((sum, a) => sum + a.price, 0);
    const totalPrice = (Number(meal.price) || 0) + addonsTotal;

    // فرز الإضافات حسب الاسم لضمان المقارنة
    const sortedAddons = [...addonsWithNumbers].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    setCartItems((prevItems) => {
      // البحث عن عنصر بنفس الوجبة ونفس الإضافات
      const existingItem = prevItems.find((item) => {
        if (item.id !== meal.id) return false;

        const itemAddonsSorted = [...item.addons].sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        return (
          JSON.stringify(itemAddonsSorted) === JSON.stringify(sortedAddons)
        );
      });

      if (existingItem) {
        // زيادة الكمية فقط
        return prevItems.map((item) =>
          item.id === meal.id &&
          JSON.stringify(
            [...item.addons].sort((a, b) => a.name.localeCompare(b.name))
          ) === JSON.stringify(sortedAddons)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      // إضافة عنصر جديد للعربة
      return [
        ...prevItems,
        { ...meal, addons: addonsWithNumbers, totalPrice, quantity: 1 },
      ];
    });
  };

  // إزالة عنصر
  const removeFromCart = (id, addons = []) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) =>
          !(
            item.id === id &&
            JSON.stringify(item.addons) === JSON.stringify(addons)
          )
      )
    );
  };

  // تعديل الكمية
  const updateQuantity = (id, addons, quantity) => {
    if (quantity < 1) {
      removeFromCart(id, addons);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id && JSON.stringify(item.addons) === JSON.stringify(addons)
          ? { ...item, quantity }
          : item
      )
    );
  };

  // ✅ حساب السعر الإجمالي للسلة كلها
  const getTotalPrice = () => {
    return cartItems
      .reduce((total, item) => {
        const addonsTotal =
          item.addons?.reduce(
            (sum, addon) => sum + Number(addon.price || 0),
            0
          ) || 0;
        return total + (Number(item.price || 0) + addonsTotal) * item.quantity;
      }, 0)
      .toFixed(2);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        getTotalPrice,
        getCartItemCount,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
