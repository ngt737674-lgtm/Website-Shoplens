import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useShop, Order, OrderStatus } from '@/context/ShopContext';

const money = (v: number) => Number(v || 0).toLocaleString('vi-VN') + 'đ';
const labels: Record<OrderStatus, string> = { pending: 'Chờ duyệt', packing: 'Đã duyệt / Chờ lấy hàng', shipping: 'Đang giao', done: 'Đã hoàn tất' };
const next: Partial<Record<OrderStatus, OrderStatus>> = { pending: 'packing', packing: 'shipping', shipping: 'done' };

export default function AdminScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { orders, advanceOrder, refreshOrders } = useShop();
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    if (user?.role === 'admin') refreshOrders().catch(e => Alert.alert('Lỗi', e.message));
  }, [user?.role, refreshOrders]));

  const refresh = async () => { setRefreshing(true); try { await refreshOrders(); } catch (e: any) { Alert.alert('Lỗi', e.message); } finally { setRefreshing(false); } };
  const update = async (order: Order) => {
    const status = next[order.status];
    if (!status) return;
    setBusyId(order.id);
    try { await advanceOrder(order.id, status); }
    catch (e: any) { Alert.alert('Không thể cập nhật', e.message); }
    finally { setBusyId(null); }
  };

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#3B6A83" /></View>;
  if (!user || user.role !== 'admin') return <View style={s.center}><Ionicons name="lock-closed" size={48} color="#3B6A83" /><Text style={s.denied}>Bạn không có quyền truy cập trang Admin.</Text><TouchableOpacity onPress={() => router.replace('/profile' as any)}><Text style={s.link}>Quay lại tài khoản</Text></TouchableOpacity></View>;

  const pending = orders.filter(o => o.status === 'pending').length;
  return <View style={s.container}>
    <View style={s.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={25} color="white" /></TouchableOpacity><View style={{ flex: 1 }}><Text style={s.title}>Quản trị đơn hàng</Text><Text style={s.subtitle}>Xin chào Admin · {orders.length} đơn hàng</Text></View><TouchableOpacity onPress={refresh}><Ionicons name="refresh" size={24} color="white" /></TouchableOpacity></View>
    <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 14 }}>
      <TouchableOpacity style={[s.action, { flex: 1 }]} onPress={() => router.push('/admin-products' as any)}>
        <Ionicons name="cube-outline" size={18} color="white" /><Text style={s.actionText}>QUẢN LÝ SẢN PHẨM</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[s.action, { flex: 1 }]} onPress={() => router.push('/admin-users' as any)}>
        <Ionicons name="people-outline" size={18} color="white" /><Text style={s.actionText}>QUẢN LÝ TÀI KHOẢN</Text>
      </TouchableOpacity>
    </View>
    <View style={s.summary}><View><Text style={s.summaryNum}>{pending}</Text><Text style={s.summaryLabel}>Đơn chờ duyệt</Text></View><View><Text style={s.summaryNum}>{orders.filter(o => o.status === 'done').length}</Text><Text style={s.summaryLabel}>Đã hoàn tất</Text></View><View><Text style={s.summaryNum}>{money(orders.reduce((n,o) => n + (o.status === 'done' ? o.total : 0), 0))}</Text><Text style={s.summaryLabel}>Tổng đã hoàn tất</Text></View></View>
    <FlatList data={orders} keyExtractor={o => o.id} contentContainerStyle={{ padding: 14, paddingBottom: 35 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />} ListEmptyComponent={<Text style={s.empty}>Chưa có đơn hàng nào.</Text>} renderItem={({ item }) => <View style={s.card}>
      <View style={s.row}><Text style={s.orderId}>#{item.id}</Text><Text style={s.status}>{labels[item.status]}</Text></View>
      <Text style={s.customer}>{item.shippingInfo?.name || 'Khách hàng'} · {item.shippingInfo?.phone || ''}</Text>
      <Text style={s.address}>{item.shippingInfo?.address || ''}</Text>
      <Text style={s.detail}>{item.items?.length || 0} sản phẩm · {item.createdAt}</Text>
      <Text style={s.total}>Tổng cộng: {money(item.total)}</Text>
      {next[item.status] && <TouchableOpacity style={s.action} disabled={busyId === item.id} onPress={() => update(item)}>{busyId === item.id ? <ActivityIndicator color="white" /> : <><Ionicons name="checkmark-circle-outline" size={19} color="white" /><Text style={s.actionText}>{item.status === 'pending' ? 'DUYỆT ĐƠN HÀNG' : item.status === 'packing' ? 'XÁC NHẬN ĐANG GIAO' : 'XÁC NHẬN ĐÃ GIAO'}</Text></>}</TouchableOpacity>}
    </View>} />
  </View>;
}
const s = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F3F6F8' }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25 }, denied: { fontSize: 17, fontWeight: '600', color: '#334', textAlign: 'center', marginVertical: 18 }, link: { color: '#3B6A83', fontWeight: 'bold' }, header: { backgroundColor: '#244F67', paddingTop: 55, paddingBottom: 22, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 15 }, title: { color: 'white', fontSize: 22, fontWeight: 'bold' }, subtitle: { color: '#D8E6ED', marginTop: 4 }, summary: { backgroundColor: 'white', margin: 14, borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, summaryNum: { color: '#244F67', fontWeight: 'bold', fontSize: 21 }, summaryLabel: { color: '#71808A', fontSize: 11, marginTop: 4 }, card: { backgroundColor: 'white', padding: 16, borderRadius: 16, marginBottom: 12, elevation: 2 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }, orderId: { fontWeight: 'bold', fontSize: 16, color: '#244F67' }, status: { color: '#C16E43', fontWeight: 'bold', fontSize: 12, flexShrink: 1, textAlign: 'right' }, customer: { fontWeight: '600', color: '#222', marginTop: 13 }, address: { color: '#687780', marginTop: 5 }, detail: { color: '#89949B', fontSize: 12, marginTop: 9 }, total: { color: '#244F67', fontWeight: 'bold', fontSize: 17, marginTop: 10 }, action: { backgroundColor: '#3B6A83', borderRadius: 11, padding: 13, marginTop: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }, actionText: { color: 'white', fontWeight: 'bold', fontSize: 13 }, empty: { textAlign: 'center', color: '#778', marginTop: 60 } });
