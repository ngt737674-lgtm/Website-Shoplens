import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';
type Account = { id: string; name: string; email: string; role: 'admin' | 'customer'; phone?: string };

export default function AdminUsersScreen() {
  const router = useRouter();
  const { user, token, loading } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    if (!token) return;
    const response = await fetch(`${API_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Không tải được tài khoản.');
    setAccounts(Array.isArray(data) ? data : []);
  }, [token]);
  useEffect(() => { if (user?.role === 'admin') load().catch(e => Alert.alert('Lỗi', e.message)); }, [user?.role, load]);

  const changeRole = (account: Account) => {
    const role = account.role === 'admin' ? 'customer' : 'admin';
    Alert.alert('Thay đổi quyền?', `Đổi ${account.email} thành ${role === 'admin' ? 'Admin' : 'Khách hàng'}?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xác nhận', onPress: async () => {
        try {
          const response = await fetch(`${API_URL}/api/admin/users/${account.id}/role`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ role }),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.message || 'Không cập nhật được quyền.');
          await load();
        } catch (e: any) { Alert.alert('Lỗi', e.message); }
      }},
    ]);
  };

  if (loading) return <View style={s.center}><ActivityIndicator /></View>;
  if (!user || user.role !== 'admin') return <View style={s.center}><Text>Bạn không có quyền truy cập.</Text></View>;
  return <View style={s.container}>
    <View style={s.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color="white" /></TouchableOpacity><Text style={s.title}>Quản lý tài khoản</Text><TouchableOpacity onPress={async () => { setRefreshing(true); try { await load(); } catch (e: any) { Alert.alert('Lỗi', e.message); } finally { setRefreshing(false); } }}><Ionicons name="refresh" size={23} color="white" /></TouchableOpacity></View>
    <FlatList data={accounts} keyExtractor={item => item.id} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); try { await load(); } catch (e: any) { Alert.alert('Lỗi', e.message); } finally { setRefreshing(false); } }} contentContainerStyle={{ padding: 14 }} ListEmptyComponent={<Text style={s.muted}>Chưa có tài khoản.</Text>} renderItem={({ item }) => <View style={s.card}>
      <View style={{ flex: 1 }}><Text style={s.name}>{item.name}</Text><Text style={s.muted}>{item.email}</Text>{item.phone ? <Text style={s.muted}>{item.phone}</Text> : null}<Text style={item.role === 'admin' ? s.admin : s.customer}>{item.role === 'admin' ? 'QUẢN TRỊ VIÊN' : 'KHÁCH HÀNG'}</Text></View>
      <TouchableOpacity style={s.action} onPress={() => changeRole(item)}><Text style={s.actionText}>{item.role === 'admin' ? 'HẠ QUYỀN' : 'CẤP ADMIN'}</Text></TouchableOpacity>
    </View>} />
  </View>;
}
const s = StyleSheet.create({
 container:{flex:1,backgroundColor:'#F3F6F8'},center:{flex:1,alignItems:'center',justifyContent:'center'},
 header:{backgroundColor:'#244F67',paddingTop:55,paddingBottom:20,paddingHorizontal:18,flexDirection:'row',alignItems:'center',gap:14},
 title:{color:'white',fontSize:21,fontWeight:'bold',flex:1},card:{backgroundColor:'white',padding:14,borderRadius:12,marginBottom:10,flexDirection:'row',alignItems:'center',gap:10},
 name:{fontSize:16,fontWeight:'bold',color:'#222'},muted:{color:'#667085',marginTop:4},admin:{color:'#067647',fontWeight:'bold',fontSize:11,marginTop:7},customer:{color:'#475467',fontWeight:'bold',fontSize:11,marginTop:7},
 action:{backgroundColor:'#244F67',paddingHorizontal:12,paddingVertical:10,borderRadius:9},actionText:{color:'white',fontSize:11,fontWeight:'bold'}
});
