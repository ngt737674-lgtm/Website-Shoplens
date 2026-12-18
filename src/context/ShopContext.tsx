
import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/context/AuthContext';
export type OrderStatus = 'pending' | 'packing' | 'shipping' | 'done';
export type PaymentMethod = 'cod' | 'bank' | 'momo';

export type CartItem = {
  key: string;
  id: number;
  variantIndex: number;
  variant?: string;
  name: string;
  price: number;
  image: any;
  quantity: number;
};

export type CheckoutInfo = {
  ids: string[];
  name: string;
  phone: string;
  address: string;
  note: string;
  voucherCode: string | null;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
};

export type Order = {
  id: string;
  userId?: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  total: number;
  shippingInfo: {
    name: string;
    phone: string;
    address: string;
  };
  note: string;
  voucherCode: string | null;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  discount: number;
};

// ĐÁNH GIÁ SẢN PHẨM
export type ProductReview = {
  id: string;
  orderId: string;
  productId: number;
  productName: string;
  userName: string;
  rating: number;
  comment: string;
  images: string[];
  createdAt: string;
};

type ProductInput = {
  id: number;
  name: string;
  price: number;
  images: any[];
  variantNames?: string[];
};

type ShopContextType = {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (
    product: ProductInput,
    quantity?: number,
    variantIndex?: number
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  orders: Order[];
  placeOrder: (info: CheckoutInfo) => Promise<Order | null>;
  advanceOrder: (id: string, status?: OrderStatus) => Promise<void>;
  refreshOrders: () => Promise<void>;

  reviews: ProductReview[];
  addReview: (
    review: Omit<ProductReview, 'id' | 'createdAt'>
  ) => boolean;
  getProductReviews: (productId: number) => ProductReview[];
  hasReviewed: (orderId: string, productId: number) => boolean;
};

const ShopContext = createContext<ShopContextType | null>(null);

const REVIEWS_STORAGE_KEY = '@shoplens_product_reviews';
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';
export function ShopProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, token, loading: authLoading } = useAuth();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const refreshOrders = useCallback(async () => {
    if (!token) { setOrders([]); return; }
    const endpoint = user?.role === 'admin' ? '/api/admin/orders' : '/api/orders';
    const response = await fetch(`${API_URL}${endpoint}`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json().catch(() => []);
    if (!response.ok) throw new Error(data.message || 'Không tải được đơn hàng.');
    setOrders(Array.isArray(data) ? data : []);
  }, [token, user?.role]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    refreshOrders().catch(error => console.warn('Tải đơn hàng:', error.message));
  }, [refreshOrders, authLoading]);

  // Tải đánh giá đã lưu khi mở ứng dụng
  useEffect(() => {
    let mounted = true;

    const loadReviews = async () => {
      try {
        const saved = await AsyncStorage.getItem(REVIEWS_STORAGE_KEY);

        if (saved && mounted) {
          setReviews(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Lỗi tải đánh giá:', error);
      } finally {
        if (mounted) setReviewsLoaded(true);
      }
    };

    loadReviews();

    return () => {
      mounted = false;
    };
  }, []);

  // Tự động lưu đánh giá mỗi khi có thay đổi
  useEffect(() => {
    if (!reviewsLoaded) return;

    AsyncStorage.setItem(
      REVIEWS_STORAGE_KEY,
      JSON.stringify(reviews)
    ).catch(error => {
      console.error('Lỗi lưu đánh giá:', error);
    });
  }, [reviews, reviewsLoaded]);

  const addToCart = (
    product: ProductInput,
    quantity = 1,
    variantIndex = 0
  ) => {
    const key = `${product.id}-${variantIndex}`;

    const variant =
      product.variantNames?.[variantIndex] ??
      (product.images.length > 1
        ? `Loại ${variantIndex + 1}`
        : undefined);

    setCart(prev => {
      const found = prev.find(i => i.key === key);

      if (found) {
        return prev.map(i =>
          i.key === key
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }

      return [
        ...prev,
        {
          key,
          id: product.id,
          variantIndex,
          variant,
          name: product.name,
          price: product.price,
          image: product.images[variantIndex] ?? product.images[0],
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity < 1) return;

    setCart(prev =>
      prev.map(i =>
        i.key === key ? { ...i, quantity } : i
      )
    );
  };

  const removeFromCart = (key: string) => {
    setCart(prev => prev.filter(i => i.key !== key));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart]
  );

 
const placeOrder = async (info: CheckoutInfo): Promise<Order | null> => {
  // Không được âm thầm trả về null vì màn hình thanh toán sẽ chỉ báo lỗi chung.
  if (authLoading) {
    throw new Error('Ứng dụng đang tải thông tin tài khoản. Vui lòng thử lại.');
  }

  if (!user || !token) {
    throw new Error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
  }

  if (!Array.isArray(info.ids) || info.ids.length === 0) {
    throw new Error('Bạn chưa chọn sản phẩm để đặt hàng.');
  }

  const selectedIds = new Set(info.ids);
  const items = cart.filter(item => selectedIds.has(item.key));

  if (items.length === 0) {
    throw new Error(
      'Không tìm thấy sản phẩm đã chọn trong giỏ hàng. Hãy quay lại giỏ hàng và chọn sản phẩm lại.'
    );
  }

  if (
    !info.name?.trim() ||
    !info.phone?.trim() ||
    !info.address?.trim()
  ) {
    throw new Error('Vui lòng nhập đầy đủ tên, số điện thoại và địa chỉ giao hàng.');
  }

  const total = Number(info.total);
  const subtotal = Number(info.subtotal);
  const shippingFee = Number(info.shippingFee);
  const discount = Number(info.discount);

  if (
    !Number.isFinite(total) ||
    !Number.isFinite(subtotal) ||
    !Number.isFinite(shippingFee) ||
    !Number.isFinite(discount) ||
    total < 0 ||
    subtotal < 0 ||
    shippingFee < 0 ||
    discount < 0
  ) {
    throw new Error('Thông tin tổng tiền không hợp lệ. Vui lòng kiểm tra lại giỏ hàng.');
  }

  const payload = {
    items,
    total,
    shippingInfo: {
      name: info.name.trim(),
      phone: info.phone.trim(),
      address: info.address.trim(),
    },
    note: info.note || '',
    voucherCode: info.voucherCode || null,
    paymentMethod: info.paymentMethod,
    subtotal,
    shippingFee,
    discount,
  };

  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (error: any) {
    console.error('Lỗi kết nối API đặt hàng:', error);
    throw new Error(
      'Không kết nối được máy chủ. Kiểm tra điện thoại và máy tính có cùng Wi-Fi, đồng thời kiểm tra địa chỉ API.'
    );
  }

  const responseText = await response.text();
  let data: any = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    console.error('API đặt hàng trả về dữ liệu không phải JSON:', responseText);
    throw new Error('Máy chủ trả về dữ liệu không hợp lệ. Hãy kiểm tra backend.');
  }

  if (!response.ok) {
    console.error('API đặt hàng báo lỗi:', response.status, data);
    throw new Error(
      data.message || `Đặt hàng thất bại. Mã lỗi: ${response.status}`
    );
  }

  const order = data?.order;

  if (!order || !order.id) {
    console.error('Dữ liệu đơn hàng trả về không hợp lệ:', data);
    throw new Error('Máy chủ chưa trả về mã đơn hàng. Đơn hàng chưa được xác nhận.');
  }

  setOrders(prev => [order as Order, ...prev]);

  // Chỉ xóa sản phẩm khỏi giỏ khi máy chủ xác nhận tạo đơn thành công.
  setCart(prev => prev.filter(item => !selectedIds.has(item.key)));

  return order as Order;
};


  // Chỉ backend cho phép Admin cập nhật trạng thái đơn.
  const advanceOrder = async (id: string, status?: OrderStatus) => {
    if (!token || user?.role !== 'admin') throw new Error('Chỉ Admin mới được duyệt đơn hàng.');
    const current = orders.find(o => o.id === id);
    const next: Record<OrderStatus, OrderStatus> = {
      pending: 'packing', packing: 'shipping', shipping: 'done', done: 'done',
    };
    const target = status || (current ? next[current.status] : undefined);
    if (!target) return;
    const response = await fetch(`${API_URL}/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: target }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Không thể cập nhật đơn.');
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: target } : o));
  };

  // Thêm đánh giá mới
  const addReview = (
    data: Omit<ProductReview, 'id' | 'createdAt'>
  ): boolean => {
    const order = orders.find(o => o.id === data.orderId);

    // Chỉ được đánh giá khi đã giao hàng
    if (!order || order.status !== 'done') return false;

    // Mỗi sản phẩm trong một đơn chỉ được đánh giá một lần
    if (
      reviews.some(
        r =>
          r.orderId === data.orderId &&
          r.productId === data.productId
      )
    ) {
      return false;
    }

    const newReview: ProductReview = {
      ...data,
      id: `RV${Date.now()}`,
      rating: Math.min(5, Math.max(1, data.rating)),
      createdAt: new Date().toLocaleString('vi-VN'),
      images: data.images || [],
    };

    setReviews(prev => [newReview, ...prev]);

    return true;
  };

  // Lấy danh sách đánh giá của một sản phẩm
  const getProductReviews = (productId: number) => {
    return reviews.filter(
      review => review.productId === productId
    );
  };

  // Kiểm tra đã đánh giá sản phẩm trong đơn hàng chưa
  const hasReviewed = (
    orderId: string,
    productId: number
  ) => {
    return reviews.some(
      review =>
        review.orderId === orderId &&
        review.productId === productId
    );
  };

  return (
    <ShopContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,

        orders,
        placeOrder,
        advanceOrder,
        refreshOrders,

        reviews,
        addReview,
        getProductReviews,
        hasReviewed,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error(
      'useShop phải được dùng bên trong <ShopProvider>'
    );
  }

  return ctx;
}
