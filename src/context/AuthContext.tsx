
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  avatarUrl?: string | null;
  bio?: string;
  gender?: string;
  dateOfBirth?: string;
  phone?: string;
};
type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  submitting: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  updateProfile: (data: {
    name?: string;
    avatarUrl?: string | null;
    bio?: string;
    gender?: string;
    dateOfBirth?: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
};

const SESSION_KEY = 'shoplens_session';
const TOKEN_KEY = 'shoplens_token';

// Thay bằng IPv4 hiện tại của máy tính đang chạy Backend.
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';

const AuthContext = createContext<AuthContextType | null>(null);

async function api(path: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const err: any = new Error(
        data.message || 'Có lỗi xảy ra, vui lòng thử lại.'
      );
      err.status = response.status;
      throw err;
    }

    return data;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new Error(
        'Máy chủ phản hồi quá lâu. Kiểm tra Backend, IP và Wi-Fi.'
      );
    }

    if (error.status) {
      throw error;
    }

    throw new Error(
      'Không kết nối được máy chủ. Kiểm tra Backend, IP và Wi-Fi.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const savedToken = await AsyncStorage.getItem(TOKEN_KEY);

        if (!savedToken) return;

        const cached = await AsyncStorage.getItem(SESSION_KEY);

        try {
          const data = await api('/api/me', {
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          });

          if (!mounted) return;

          setToken(savedToken);
          setUser(data.user);

          await AsyncStorage.setItem(
            SESSION_KEY,
            JSON.stringify(data.user)
          );
        } catch (error: any) {
          if (error.status === 401 || error.status === 404) {
            await AsyncStorage.multiRemove([
              TOKEN_KEY,
              SESSION_KEY,
            ]);
          } else if (cached && mounted) {
            // Mất mạng tạm thời: dùng thông tin đã lưu.
            try {
              setToken(savedToken);
              setUser(JSON.parse(cached));
            } catch {
              await AsyncStorage.multiRemove([
                TOKEN_KEY,
                SESSION_KEY,
              ]);
            }
          }
        }
      } catch (error) {
        console.log('Khôi phục đăng nhập lỗi:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const saveSession = async (data: {
    token: string;
    user: User;
  }) => {
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify(data.user)
    );

    setToken(data.token);
    setUser(data.user);
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    setSubmitting(true);

    try {
      const data = await api('/api/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });

      await saveSession(data);
    } finally {
      setSubmitting(false);
    }
  };

  const login = async (email: string, password: string) => {
    setSubmitting(true);

    try {
      const data = await api('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      await saveSession(data);
    } finally {
      setSubmitting(false);
    }
  };

  const updateProfile = async (profile: {
    name?: string;
    avatarUrl?: string | null;
    bio?: string;
    gender?: string;
    dateOfBirth?: string;
    phone?: string;
  }) => {
    if (!token) throw new Error('Vui lòng đăng nhập lại.');

    const data = await api('/api/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(profile),
    });

    setUser(data.user);

    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify(data.user)
    );
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([
      TOKEN_KEY,
      SESSION_KEY,
    ]);

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        submitting,
        register,
        login,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth phải nằm trong AuthProvider');
  }

  return ctx;
}