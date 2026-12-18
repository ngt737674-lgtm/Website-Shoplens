import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';
type Product = { _id: string; name: string; price: number; category?: string; description?: string; promotion?: string; location?: string; color?: string; emoji?: string };

export default function AdminProductsScreen() {
  const router = useRouter();
  const { user, token, loading } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    const response = await fetch(`${API_URL}/products`);
    const data = await response.json().catch(() => []);
    if (!response.ok) throw new Error(data.message || 'Không tải được sản phẩm.');
    setItems(Array.isArray(data) ? data : []);
  }, [token]);

  useEffect(() => { if (user?.role === 'admin') load().catch(e => Alert.alert('Lỗi', e.message)); }, [user?.role, load]);

  const reset = () => { setEditing(null); setName(''); setPrice(''); setCategory(''); setDescription(''); };
  const save = async () => {
    const numericPrice = Number(price);
    if (!name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      Alert.alert('Thiếu thông tin', 'Nhập tên sản phẩm và giá hợp lệ.'); return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/products${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: name.trim(), price: numericPrice, category: category.trim(), description: description.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Không lưu được sản phẩm.');
      reset(); await load(); Alert.alert('Thành công', data.message || 'Đã lưu sản phẩm.');
    } catch (e: any) { Alert.alert('Lỗi', e.message); } finally { setBusy(false); }
  };
  const edit = (item: Product) => { setEditing(item._id); setName(item.name); setPrice(String(item.price)); setCategory(item.category || ''); setDescription(item.description || ''); };
  const remove = (item: Product) => Alert.alert('Xóa sản phẩm?', `Bạn có chắc muốn xóa "${item.name}"?`, [
    { text: 'Hủy', style: 'cancel' },
    { text: 'Xóa', style: 'destructive', onPress: async () => {
      try {
        const response = await fetch(`${API_URL}/products/${item._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Không xóa được sản phẩm.');
        await load();
      } catch (e: any) { Alert.alert('Lỗi', e.message); }
    }},
  ]);

  if (loading) return <View style={s.center}><ActivityIndicator /></View>;
  if (!user || user.role !== 'admin') return <View style={s.center}><Text>Bạn không có quyền truy cập.</Text></View>;

  return <View style={s.container}>
    <View style={s.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color="white" /></TouchableOpacity><Text style={s.title}>Quản lý sản phẩm</Text></View>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 14, paddingBottom: 35 }}>
      <View style={s.form}>
        <Text style={s.formTitle}>{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</Text>
        <TextInput style={s.input} placeholder="Tên sản phẩm" value={name} onChangeText={setName} />
        <TextInput style={s.input} placeholder="Giá (VNĐ)" value={price} onChangeText={setPrice} keyboardType="numeric" />
        <TextInput style={s.input} placeholder="Danh mục" value={category} onChangeText={setCategory} />
        <TextInput style={[s.input, { minHeight: 70 }]} placeholder="Mô tả" value={description} onChangeText={setDescription} multiline />
        <TouchableOpacity style={s.primary} onPress={save} disabled={busy}>{busy ? <ActivityIndicator color="white" /> : <Text style={s.primaryText}>{editing ? 'LƯU THAY ĐỔI' : 'THÊM SẢN PHẨM'}</Text>}</TouchableOpacity>
        {editing && <TouchableOpacity onPress={reset} style={{ padding: 10, alignItems: 'center' }}><Text>Hủy chỉnh sửa</Text></TouchableOpacity>}
      </View>
      <Text style={s.section}>Danh sách sản phẩm ({items.length})</Text>
      {items.map(item => <View key={item._id} style={s.card}>
        <View style={{ flex: 1 }}><Text style={s.itemTitle}>{item.name}</Text><Text style={s.muted}>{Number(item.price).toLocaleString('vi-VN')}đ · {item.category || 'Chưa phân loại'}</Text></View>
        <TouchableOpacity onPress={() => edit(item)} style={s.iconBtn}><Ionicons name="create-outline" size={22} color="#244F67" /></TouchableOpacity>
        <TouchableOpacity onPress={() => remove(item)} style={s.iconBtn}><Ionicons name="trash-outline" size={22} color="#B42318" /></TouchableOpacity>
      </View>)}
      {!items.length && <Text style={s.muted}>Chưa có sản phẩm trong bộ sưu tập MongoDB products.</Text>}
    </ScrollView>
  </View>;
}
const s = StyleSheet.create({
 container:{flex:1,backgroundColor:'#F3F6F8'},center:{flex:1,alignItems:'center',justifyContent:'center'},
 header:{backgroundColor:'#244F67',paddingTop:55,paddingBottom:20,paddingHorizontal:18,flexDirection:'row',alignItems:'center',gap:14},
 title:{color:'white',fontSize:21,fontWeight:'bold'},form:{backgroundColor:'white',borderRadius:14,padding:14,gap:10},
 formTitle:{fontSize:17,fontWeight:'bold',color:'#244F67'},input:{backgroundColor:'#F5F7F8',borderRadius:9,padding:12,fontSize:15},
 primary:{backgroundColor:'#244F67',borderRadius:10,padding:14,alignItems:'center'},primaryText:{color:'white',fontWeight:'bold'},
 section:{fontSize:18,fontWeight:'bold',marginVertical:15,color:'#244F67'},card:{backgroundColor:'white',padding:13,borderRadius:12,marginBottom:9,flexDirection:'row',alignItems:'center',gap:8},
 itemTitle:{fontWeight:'600',color:'#222'},muted:{color:'#667085',marginTop:4},iconBtn:{padding:7}
});
