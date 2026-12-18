
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
const money = (v: number) => v.toLocaleString('vi-VN') + 'đ';

export default function CartScreen() {
  const { user, loading } = useAuth();
  
  const router = useRouter();
  const { cart, updateQuantity, removeFromCart } = useShop();
  const [selected, setSelected] = useState<string[]>([]);

  const validSelected = useMemo(
    () => selected.filter(id => cart.some(i => i.key === id)),
    [selected, cart]
  );

  const toggle = (key: string) =>
    setSelected(prev =>
      prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]
    );

  const allSelected = cart.length > 0 && validSelected.length === cart.length;
  const toggleAll = () => setSelected(allSelected ? [] : cart.map(i => i.key));

  const selectedTotal = useMemo(
    () =>
      cart
        .filter(i => validSelected.includes(i.key))
        .reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart, validSelected]
  );

  const goCheckout = () => {
    // Chưa chọn sản phẩm
    if (validSelected.length === 0) {
      Alert.alert(
        'Chưa chọn sản phẩm',
        'Hãy tích chọn sản phẩm bạn muốn đặt.'
      );
      return;
    }

    // Đang kiểm tra đăng nhập
    if (loading) {
      Alert.alert(
        'Vui lòng chờ',
        'Đang kiểm tra trạng thái đăng nhập.'
      );
      return;
    }

    // Chưa đăng nhập
    if (!user) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Bạn cần đăng nhập tài khoản để tiếp tục đặt hàng.',
        [
          {
            text: 'Để sau',
            style: 'cancel',
          },
          {
            text: 'Đăng nhập',
            onPress: () => {
              router.push({
                pathname: '/login' as any,
                params: {
                  returnTo: '/checkout',
                  ids: validSelected.join(','),
                },
              });
            },
          },
          {
            text: 'Đăng ký',
            onPress: () => {
              router.push({
                pathname: '/register' as any,
                params: {
                  returnTo: '/checkout',
                  ids: validSelected.join(','),
                },
              });
            },
          },
        ]
      );
      return;
    }

    // Đã đăng nhập: chuyển đến thanh toán
    router.push({
      pathname: '/checkout' as any,
      params: {
        ids: validSelected.join(','),
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={27} color="#477D9B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        <View style={{ width: 27 }} />
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="bag-outline" size={64} color="#9BB4C2" />
          <Text style={styles.emptyText}>Giỏ hàng đang trống</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()}>
            <Text style={styles.primaryText}>Tiếp tục mua sắm</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={i => i.key}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => {
              const checked = validSelected.includes(item.key);
              return (
                <View style={styles.item}>
                  <TouchableOpacity
                    onPress={() => toggle(item.key)}
                    style={{ marginRight: 8 }}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={26}
                      color={checked ? '#579BC2' : '#9BB4C2'}
                    />
                  </TouchableOpacity>
                  <Image source={item.image} style={styles.itemImage} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    {item.variant ? (
                      <Text style={styles.itemVariant}>Loại: {item.variant}</Text>
                    ) : null}
                    <Text style={styles.itemPrice}>{money(item.price)}</Text>

                    <View style={styles.qtyRow}>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.key, item.quantity - 1)}
                      >
                        <Text style={styles.qtyBtnText}>−</Text>
                      </TouchableOpacity>
                      <TextInput
  key={`${item.key}-${item.quantity}`}
  style={styles.qtyNumInput}
  defaultValue={String(item.quantity)}
  keyboardType="number-pad"
  maxLength={5}
  selectTextOnFocus
  returnKeyType="done"
  onEndEditing={({ nativeEvent }) => {
    const value = parseInt(nativeEvent.text, 10);
    updateQuantity(
      item.key,
      Number.isFinite(value) && value > 0 ? value : 1
    );
  }}
/>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.key, item.quantity + 1)}
                      >
                        <Text style={styles.qtyBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => removeFromCart(item.key)}>
                    <Ionicons name="trash-outline" size={22} color="#E5533D" />
                  </TouchableOpacity>
                </View>
              );
            }}
          />

          <View style={styles.footer}>
            <TouchableOpacity style={styles.allRow} onPress={toggleAll}>
              <Ionicons
                name={allSelected ? 'checkbox' : 'square-outline'}
                size={24}
                color={allSelected ? '#579BC2' : '#9BB4C2'}
              />
              <Text style={styles.allText}>Tất cả</Text>
            </TouchableOpacity>

            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalValue}>{money(selectedTotal)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, validSelected.length === 0 && { opacity: 0.5 }]}
              onPress={goCheckout}
              disabled={validSelected.length === 0}
            >
              <Text style={styles.primaryText}>ĐẶT HÀNG ({validSelected.length})</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FCFF' },
  header: {
    paddingTop: 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: '#477D9B' },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  emptyText: { color: '#7898AA', fontSize: 16 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    elevation: 2,
  },
  itemImage: { width: 84, height: 84, borderRadius: 10 },
  itemName: { color: '#45677D', fontWeight: '600', fontSize: 13 },
  itemVariant: { color: '#7898AA', fontSize: 12, marginTop: 2 },
  itemPrice: { color: '#5B9BC0', fontWeight: 'bold', marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: '#C9E1EF',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 18, color: '#579BC2' },
  qtyNum: { fontSize: 16, color: '#45677D' },
  qtyNumInput: {
  fontSize: 16,
  color: '#45677D',
  minWidth: 42,
  height: 34,
  textAlign: 'center',
  borderWidth: 1,
  borderColor: '#C9E1EF',
  borderRadius: 8,
  paddingVertical: 0,
  paddingHorizontal: 4,
},
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#EDF4F8',
  },
  allRow: { flexDirection: 'row', alignItems: 'center' },
  allText: { marginLeft: 6, color: '#45677D' },
  totalLabel: { color: '#8EADBF', fontSize: 12 },
  totalValue: { color: '#579BC2', fontSize: 20, fontWeight: 'bold' },
  primaryBtn: {
    backgroundColor: '#83BBDD',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryText: { color: 'white', fontWeight: 'bold' },
});