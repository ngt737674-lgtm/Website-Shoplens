import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Mật khẩu quá ngắn', 'Mật khẩu tối thiểu 8 ký tự.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Mật khẩu không khớp', 'Vui lòng nhập lại mật khẩu xác nhận.');
      return;
    }
    try {
      setBusy(true);
      await register(name.trim(), email.trim(), password);
      router.replace('/' as any);
    } catch (e: any) {
      Alert.alert('Đăng ký thất bại', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Text style={s.brand}>ShopLens</Text>
        <Text style={s.title}>Tạo tài khoản</Text>

        <View style={s.field}>
          <Ionicons name="person-outline" size={20} color="#7898AA" />
          <TextInput style={s.input} placeholder="Họ và tên" value={name} onChangeText={setName} />
        </View>
        <View style={s.field}>
          <Ionicons name="mail-outline" size={20} color="#7898AA" />
          <TextInput
            style={s.input}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>
        <View style={s.field}>
          <Ionicons name="lock-closed-outline" size={20} color="#7898AA" />
          <TextInput
            style={s.input}
            placeholder="Mật khẩu (tối thiểu 8 ký tự)"
            secureTextEntry={!showPw}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPw(v => !v)}>
            <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7898AA" />
          </TouchableOpacity>
        </View>
        <View style={s.field}>
          <Ionicons name="lock-closed-outline" size={20} color="#7898AA" />
          <TextInput
            style={s.input}
            placeholder="Nhập lại mật khẩu"
            secureTextEntry={!showPw}
            value={confirm}
            onChangeText={setConfirm}
          />
        </View>

        <TouchableOpacity style={[s.btn, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="white" /> : <Text style={s.btnText}>ĐĂNG KÝ</Text>}
        </TouchableOpacity>

        <View style={s.bottom}>
          <Text style={s.muted}>Đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.replace('/login' as any)}>
            <Text style={s.link}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FCFF' },
  body: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  brand: { fontSize: 15, fontWeight: 'bold', color: '#579BC2', textAlign: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#477D9B', textAlign: 'center', marginBottom: 10 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#C9E1EF',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  input: { flex: 1, paddingVertical: 14, color: '#45677D', fontSize: 15 },
  btn: { backgroundColor: '#83BBDD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 6 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  bottom: { flexDirection: 'row', justifyContent: 'center', marginTop: 6 },
  muted: { color: '#7898AA' },
  link: { color: '#579BC2', fontWeight: 'bold' },
});