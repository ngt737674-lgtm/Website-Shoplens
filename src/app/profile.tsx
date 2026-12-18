import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import * as ImagePicker from 'expo-image-picker';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const orderStatuses: { key: string; label: string; icon: IconName }[] = [
  { key: 'pending', label: 'Chờ xác nhận', icon: 'time-outline' },
  { key: 'packing', label: 'Chờ lấy hàng', icon: 'cube-outline' },
  { key: 'shipping', label: 'Đang giao', icon: 'car-outline' },
  { key: 'done', label: 'Đã giao', icon: 'checkmark-done-outline' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { cartCount, orders } = useShop();
  const { user, loading, logout, updateProfile } = useAuth();
  const [savingAvatar, setSavingAvatar] = React.useState(false);

  const changeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { Alert.alert('Cần cấp quyền', 'Cho phép truy cập thư viện ảnh để đổi ảnh đại diện.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.55, base64: true });
      if (result.canceled || !result.assets[0]?.base64) return;
      setSavingAvatar(true);
      await updateProfile({ avatarUrl: `data:image/jpeg;base64,${result.assets[0].base64}` });
      Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện.');
    } catch (error: any) { Alert.alert('Không thể đổi ảnh', error.message || 'Vui lòng thử lại.'); }
    finally { setSavingAvatar(false); }
  };

  const countByStatus = (key: string) =>
    orders.filter(o => o.status === key).length;

  const go = (path: string) => {
   const available = ['/cart', '/orders', '/addresses'];
    if (available.some(p => path.startsWith(p))) {
      router.push(path as any);
    } else {
      Alert.alert('Sắp ra mắt', 'Tính năng này đang được phát triển.');
    }
  };

  const menu: { label: string; icon: IconName; path: string; badge?: number }[] = [
    { label: 'Giỏ hàng', icon: 'bag-outline', path: '/cart', badge: cartCount },
    { label: 'Đơn đã đặt', icon: 'receipt-outline', path: '/orders' },
    { label: 'Địa chỉ giao hàng', icon: 'location-outline', path: '/addresses' },
  ];

  const confirmLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login' as any);
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#3B6A83" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Tài khoản của tôi</Text>
            <Text style={styles.headerSub}>Chào mừng bạn đến với 银媚 LENS</Text>
          </View>
         
        </View>

        {/* THÔNG TIN CÁ NHÂN / ĐĂNG NHẬP */}
        {/* THÔNG TIN CÁ NHÂN / ĐĂNG NHẬP */}
        {user ? (
          <View style={styles.card}>
            <View style={styles.userRow}>
              <TouchableOpacity
                style={styles.avatar}
                onPress={changeAvatar}
                disabled={savingAvatar}
              >
                {user.avatarUrl ? (
                  <Image
                    source={{ uri: user.avatarUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Ionicons name="person" size={44} color="white" />
                )}

                <View style={styles.avatarEdit}>
                  <Ionicons name="camera" size={13} color="white" />
                </View>
              </TouchableOpacity>

              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>

                <Text style={styles.userRole}>
                  {user.role === 'admin'
                    ? 'QUẢN TRỊ VIÊN'
                    : 'KHÁCH HÀNG'}
                </Text>

                {savingAvatar && (
                  <Text style={styles.userRole}>
                    Đang cập nhật ảnh...
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.divider} />

            <InfoRow
              icon="person-outline"
              label="Họ tên"
              value={user.name}
            />

            <InfoRow
              icon="mail-outline"
              label="Email"
              value={user.email}
            />

            <InfoRow
              icon="shield-checkmark-outline"
              label="Trạng thái"
              value="Đã đăng nhập"
              last
            />

            <TouchableOpacity
              style={{
                marginTop: 18,
                backgroundColor: '#3B6A83',
                padding: 15,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <Ionicons
                name="create-outline"
                size={21}
                color="white"
              />
              <Text
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: 16,
                }}
              >
                SỬA HỒ SƠ
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.userRow}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: '#9DB9C9' },
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={44}
                  color="white"
                />
              </View>

              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={styles.userName}>
                  Bạn chưa đăng nhập
                </Text>
                <Text style={styles.userEmail}>
                  Đăng nhập để đặt hàng và xem đơn của bạn
                </Text>
              </View>
            </View>

            <View style={styles.authRow}>
              <TouchableOpacity
                style={[styles.authBtn, styles.authBtnPrimary]}
                onPress={() => router.push('/login' as any)}
              >
                <Text style={styles.authBtnPrimaryText}>
                  Đăng nhập
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.authBtn, styles.authBtnOutline]}
                onPress={() => router.push('/register' as any)}
              >
                <Text style={styles.authBtnOutlineText}>
                  Đăng ký
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {user?.role === 'admin' && (
          <TouchableOpacity style={styles.adminButton} onPress={() => router.push('/admin' as any)}>
            <Ionicons name="shield-checkmark" size={23} color="white" />
            <Text style={styles.adminButtonText}>TRANG QUẢN TRỊ ADMIN</Text>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        )}

        {/* ĐƠN HÀNG CỦA TÔI */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Đơn hàng của tôi</Text>
            <TouchableOpacity onPress={() => go('/orders')}>
              <Text style={styles.seeAll}>Xem tất cả ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statusRow}>
            {orderStatuses.map(s => {
              const n = countByStatus(s.key);
              return (
                <TouchableOpacity
                  key={s.key}
                  style={styles.statusItem}
                  onPress={() => go(`/orders?status=${s.key}`)}
                >
                  <View>
                    <Ionicons name={s.icon} size={28} color="#3B6A83" />
                    {n > 0 && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{n}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.statusLabel}>{s.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* MENU NHANH */}
        <View style={styles.card}>
          {menu.map((m, i) => (
            <TouchableOpacity
              key={m.label}
              style={[
                styles.menuRow,
                i === menu.length - 1 && !user && { borderBottomWidth: 0 },
              ]}
              onPress={() => go(m.path)}
            >
              <Ionicons name={m.icon} size={24} color="#3B6A83" />
              <Text style={styles.menuLabel}>{m.label}</Text>
              {!!m.badge && m.badge > 0 && (
                <View style={[styles.badge, styles.badgeInline]}>
                  <Text style={styles.badgeText}>{m.badge}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={20} color="#9DB9C9" />
            </TouchableOpacity>
          ))}

          {user && (
            <TouchableOpacity style={styles.logoutBtn} onPress={confirmLogout}>
              <Ionicons name="log-out-outline" size={24} color="#3B6A83" />
              <Text style={styles.logoutText}>Đăng xuất</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* HỖ TRỢ */}
        <View style={styles.support}>
          <Ionicons name="headset-outline" size={28} color="#3B6A83" />
          <Text style={styles.supportText}>
            Cần hỗ trợ? Liên hệ bộ phận chăm sóc khách hàng 银媚 LENS.
          </Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* THANH ĐIỀU HƯỚNG DƯỚI */}
      <View style={styles.bottomMenu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.replace('/' as any)}
        >
          <Ionicons name="home-outline" size={23} color="#9BB4C2" />
          <Text style={styles.menuText}>Trang chủ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.replace('/' as any)}
        >
          <Ionicons name="grid-outline" size={23} color="#9BB4C2" />
          <Text style={styles.menuText}>Danh mục</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/cart' as any)}
        >
          <View>
            <Ionicons name="bag-outline" size={23} color="#9BB4C2" />
            {cartCount > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.menuText}>Giỏ hàng</Text>
        </TouchableOpacity>

      
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="person-outline" size={23} color="#65A9D0" />
          <Text style={[styles.menuText, styles.menuActive]}>Cá nhân</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: IconName;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
      <Ionicons name={icon} size={24} color="#3B6A83" />
      <View style={{ marginLeft: 16, flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
    bottomMenu: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingTop: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: '#EDF4F8',
    justifyContent: 'space-around',
  },
  menuItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  menuText: {
    fontSize: 9,
    color: '#9BB4C2',
  },
  menuActive: {
    color: '#65A9D0',
    fontWeight: 'bold',
  },
  menuBadge: {
    position: 'absolute',
    right: -10,
    top: -6,
    backgroundColor: '#E5533D',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: '#3B6A83',
    paddingTop: 56,
    paddingBottom: 22,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: { color: 'white', fontSize: 26, fontWeight: 'bold' },
  headerSub: { color: 'white', fontSize: 15, marginTop: 6 },
  gear: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 22,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 19, fontWeight: 'bold', color: '#222' },
  seeAll: { color: '#3B6A83', fontSize: 14 },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 18 },

  userRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3B6A83',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#222' },
  userEmail: { fontSize: 15, color: '#777', marginTop: 4 },
  userRole: { fontSize: 11, color: '#3B6A83', fontWeight: 'bold', marginTop: 4 },
  avatarImage: { width: 80, height: 80, borderRadius: 40 },
  avatarEdit: { position: 'absolute', right: -2, bottom: -2, width: 25, height: 25, borderRadius: 13, backgroundColor: '#E28B65', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'white' },
  adminButton: { marginHorizontal: 16, marginTop: 16, borderRadius: 15, backgroundColor: '#244F67', padding: 17, flexDirection: 'row', alignItems: 'center', gap: 12 },
  adminButtonText: { flex: 1, color: 'white', fontWeight: 'bold', fontSize: 15 },

  authRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  authBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authBtnPrimary: { backgroundColor: '#3B6A83' },
  authBtnPrimaryText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  authBtnOutline: { borderWidth: 1.5, borderColor: '#3B6A83' },
  authBtnOutlineText: { color: '#3B6A83', fontWeight: 'bold', fontSize: 16 },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  infoLabel: { fontSize: 13, color: '#888' },
  infoValue: { fontSize: 17, fontWeight: '600', color: '#222', marginTop: 2 },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  statusItem: { flex: 1, alignItems: 'center', gap: 8 },
  statusLabel: { fontSize: 12, color: '#555', textAlign: 'center' },

  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: '#E5533D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInline: { position: 'relative', top: 0, right: 0, marginRight: 8 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },

  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  menuLabel: { flex: 1, marginLeft: 16, fontSize: 16, color: '#222' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 56,
    marginTop: 18,
    borderWidth: 1.5,
    borderColor: '#3B6A83',
    borderRadius: 14,
  },
  logoutText: { fontSize: 17, fontWeight: 'bold', color: '#3B6A83' },

  support: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'white',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
  },
  supportText: { flex: 1, fontSize: 16, color: '#7cadc5' },
});