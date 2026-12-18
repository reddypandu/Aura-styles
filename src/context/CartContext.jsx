import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('aura_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('aura_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const getCartKey = (productId, size) => `${productId}__${size || 'M'}`;

  const addToCart = (product, size = null, quantityToAdd = 1) => {
    const defaultSize =
      size || (Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : 'M');
    const cartKey = getCartKey(product.id, defaultSize);

    setCartItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => (item.cartKey || getCartKey(item.id, item.size)) === cartKey
      );
      if (existingItem) {
        return prevItems.map((item) =>
          (item.cartKey || getCartKey(item.id, item.size)) === cartKey
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item
        );
      }
      return [
        ...prevItems,
        {
          ...product,
          size: defaultSize,
          cartKey,
          quantity: quantityToAdd,
        },
      ];
    });
  };

  const removeFromCart = (cartKeyOrId) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => (item.cartKey || getCartKey(item.id, item.size)) !== cartKeyOrId && item.id !== cartKeyOrId
      )
    );
  };

  const updateQuantity = (cartKeyOrId, quantity) => {
    if (quantity < 1) return;
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        (item.cartKey || getCartKey(item.id, item.size)) === cartKeyOrId || item.id === cartKeyOrId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
