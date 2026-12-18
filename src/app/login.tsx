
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
export default function LoginScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    returnTo?: string;
    ids?: string;
  }>();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập email và mật khẩu.');
      return;
    }
    try {
      setBusy(true);
      await login(email.trim(), password);
     if (params.returnTo === '/checkout' && params.ids) {
  router.replace({
    pathname: '/checkout' as any,
    params: { ids: params.ids },
  });
} else {
  router.replace('/' as any);
}
    } catch (e: any) {
      Alert.alert('Đăng nhập thất bại', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Text style={s.brand}>ShopLens</Text>
        <Text style={s.title}>Đăng nhập</Text>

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
            placeholder="Mật khẩu"
            secureTextEntry={!showPw}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPw(v => !v)}>
            <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7898AA" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[s.btn, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="white" /> : <Text style={s.btnText}>ĐĂNG NHẬP</Text>}
        </TouchableOpacity>

        <View style={s.bottom}>
          <Text style={s.muted}>Chưa có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.replace('/register' as any)}>
            <Text style={s.link}>Đăng ký</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.replace('/' as any)}>
          <Text style={[s.muted, { textAlign: 'center', marginTop: 18 }]}>Để sau, xem sản phẩm trước</Text>
        </TouchableOpacity>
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