
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';

type Address = {
  _id: string;
  recipient: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  isDefault: boolean;
};

const emptyForm = {
  recipient: '',
  phone: '',
  address: '',
  ward: '',
  district: '',
  city: '',
};

export default function AddressesScreen() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [isDefault, setIsDefault] = useState(true);

  const loadAddresses = useCallback(async () => {
    if (!token) {
      setAddresses([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/addresses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(data.message || 'Không lấy được địa chỉ.');
      }

      setAddresses(Array.isArray(data) ? data : []);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không tải được địa chỉ.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      if (!authLoading) loadAddresses();
    }, [authLoading, loadAddresses])
  );

  const updateField = (key: keyof typeof emptyForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setIsDefault(addresses.length === 0);
    setShowForm(false);
  };

  const openAddForm = () => {
    setForm({
      ...emptyForm,
      recipient: user?.name || '',
      phone: user?.phone || '',
    });
    setEditingId(null);
    setIsDefault(addresses.length === 0);
    setShowForm(true);
  };

  const openEditForm = (item: Address) => {
    setForm({
      recipient: item.recipient,
      phone: item.phone,
      address: item.address,
      ward: item.ward,
      district: item.district,
      city: item.city,
    });
    setEditingId(item._id);
    setIsDefault(item.isDefault);
    setShowForm(true);
  };

  const saveAddress = async () => {
    if (!token) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập lại.');
      return;
    }

    const values = Object.values(form);

    if (values.some(value => !value.trim())) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ thông tin địa chỉ.');
      return;
    }

    if (!/^(0|\+84)\d{9}$/.test(form.phone.trim())) {
      Alert.alert('Số điện thoại không hợp lệ', 'Ví dụ: 0901234567');
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingId
          ? `${API_URL}/api/addresses/${editingId}`
          : `${API_URL}/api/addresses`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            isDefault,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Không thể lưu địa chỉ.');
      }

      Alert.alert('Thành công', editingId ? 'Đã cập nhật địa chỉ.' : 'Đã lưu địa chỉ.');
      resetForm();
      await loadAddresses();
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể lưu địa chỉ.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = (id: string) => {
    Alert.alert('Xóa địa chỉ', 'Bạn có chắc muốn xóa địa chỉ này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}/api/addresses/${id}`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
              throw new Error(data.message || 'Không thể xóa địa chỉ.');
            }

            await loadAddresses();
          } catch (error: any) {
            Alert.alert('Lỗi', error.message || 'Không thể xóa địa chỉ.');
          }
        },
      },
    ]);
  };

  const setDefaultAddress = async (item: Address) => {
    try {
      const response = await fetch(
        `${API_URL}/api/addresses/${item._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            recipient: item.recipient,
            phone: item.phone,
            address: item.address,
            ward: item.ward,
            district: item.district,
            city: item.city,
            isDefault: true,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Không thể chọn địa chỉ.');
      }

      await loadAddresses();
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể chọn địa chỉ.');
    }
  };

  const renderInput = (
    label: string,
    key: keyof typeof emptyForm,
    placeholder: string,
    keyboardType: 'default' | 'phone-pad' = 'default'
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#9AAAB4"
        value={form[key]}
        onChangeText={value => updateField(key, value)}
        keyboardType={keyboardType}
      />
    </View>
  );

  if (authLoading || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3B6A83" />
        <Text style={styles.loadingText}>Đang tải địa chỉ...</Text>
      </View>
    );
  }

  if (!user || !token) {
    return (
      <View style={styles.center}>
        <Ionicons name="person-circle-outline" size={55} color="#9DB9C9" />
        <Text style={styles.emptyTitle}>Bạn chưa đăng nhập</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/login' as any)}
        >
          <Text style={styles.primaryButtonText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#3B6A83" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Địa chỉ giao hàng</Text>

        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {!showForm ? (
          <>
            <View style={styles.intro}>
              <Ionicons name="location-outline" size={25} color="#3B6A83" />
              <View style={{ flex: 1 }}>
                <Text style={styles.introTitle}>Địa chỉ của tôi</Text>
                <Text style={styles.introText}>
                  Quản lý địa chỉ để thanh toán nhanh hơn.
                </Text>
              </View>
            </View>

            {addresses.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="location-outline" size={55} color="#B5C7D0" />
                <Text style={styles.emptyTitle}>Chưa có địa chỉ giao hàng</Text>
                <Text style={styles.emptyText}>
                  Thêm địa chỉ để sử dụng khi đặt hàng.
                </Text>
              </View>
            ) : (
              addresses.map(item => (
                <View key={item._id} style={styles.addressCard}>
                  <View style={styles.addressTop}>
                    <View style={styles.recipientRow}>
                      <Ionicons name="person-outline" size={19} color="#3B6A83" />
                      <Text style={styles.recipient}>{item.recipient}</Text>
                    </View>

                    {item.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultText}>Mặc định</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.phone}>{item.phone}</Text>

                  <Text style={styles.addressText}>
                    {item.address}, {item.ward}, {item.district}, {item.city}
                  </Text>

                  <View style={styles.cardDivider} />

                  <View style={styles.actions}>
                    {!item.isDefault && (
                      <TouchableOpacity
                        onPress={() => setDefaultAddress(item)}
                        style={styles.action}
                      >
                        <Text style={styles.actionText}>Đặt mặc định</Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      onPress={() => openEditForm(item)}
                      style={styles.action}
                    >
                      <Ionicons name="create-outline" size={17} color="#3B6A83" />
                      <Text style={styles.actionText}>Sửa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => deleteAddress(item._id)}
                      style={styles.action}
                    >
                      <Ionicons name="trash-outline" size={17} color="#D9534F" />
                      <Text style={[styles.actionText, { color: '#D9534F' }]}>
                        Xóa
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}

            <TouchableOpacity style={styles.primaryButton} onPress={openAddForm}>
              <Ionicons name="add-circle-outline" size={21} color="white" />
              <Text style={styles.primaryButtonText}>Thêm địa chỉ mới</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.formTitle}>
              {editingId ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}
            </Text>

            {renderInput('Họ và tên người nhận', 'recipient', 'Nhập họ tên')}
            {renderInput('Số điện thoại', 'phone', 'Nhập số điện thoại', 'phone-pad')}
            {renderInput('Địa chỉ cụ thể', 'address', 'Số nhà, tên đường')}
            {renderInput('Phường / Xã', 'ward', 'Nhập phường hoặc xã')}
            {renderInput('Quận / Huyện', 'district', 'Nhập quận hoặc huyện')}
            {renderInput('Tỉnh / Thành phố', 'city', 'Nhập tỉnh hoặc thành phố')}

            <TouchableOpacity
              style={styles.defaultOption}
              onPress={() => setIsDefault(prev => !prev)}
            >
              <Ionicons
                name={isDefault ? 'checkbox' : 'square-outline'}
                size={23}
                color="#3B6A83"
              />
              <Text style={styles.defaultOptionText}>
                Đặt làm địa chỉ mặc định
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryButton, saving && { opacity: 0.6 }]}
              onPress={saveAddress}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={20} color="white" />
                  <Text style={styles.primaryButtonText}>Lưu địa chỉ</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
              <Text style={styles.cancelText}>Hủy</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8FA',
  },
  center: {
    flex: 1,
    backgroundColor: '#F5F8FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: '#647985',
  },
  header: {
    height: 58,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E7EEF2',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B6A83',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  intro: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 15,
  },
  introTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#304E60',
  },
  introText: {
    fontSize: 13,
    color: '#82949F',
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 13,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3B6A83',
    marginTop: 12,
  },
  emptyText: {
    color: '#8497A2',
    textAlign: 'center',
    marginTop: 7,
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 13,
    padding: 16,
    marginBottom: 13,
  },
  addressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  recipient: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#304E60',
  },
  defaultBadge: {
    backgroundColor: '#E8F2F7',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  defaultText: {
    color: '#3B6A83',
    fontSize: 11,
    fontWeight: 'bold',
  },
  phone: {
    color: '#657985',
    marginTop: 9,
  },
  addressText: {
    color: '#657985',
    lineHeight: 21,
    marginTop: 8,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F3',
    marginVertical: 13,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 20,
    flexWrap: 'wrap',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    color: '#3B6A83',
    fontWeight: '600',
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: '#3B6A83',
    minHeight: 49,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
    paddingHorizontal: 15,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#3B6A83',
    marginBottom: 18,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    color: '#3B596B',
    fontWeight: '600',
    marginBottom: 7,
    fontSize: 14,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#DCE6EB',
    borderRadius: 10,
    paddingHorizontal: 13,
    height: 48,
    color: '#304E60',
    fontSize: 14,
  },
  defaultOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 4,
    marginBottom: 10,
  },
  defaultOptionText: {
    color: '#405F70',
    fontSize: 14,
  },
  cancelButton: {
    alignItems: 'center',
    padding: 14,
  },
  cancelText: {
    color: '#718692',
    fontWeight: '600',
  },
});
