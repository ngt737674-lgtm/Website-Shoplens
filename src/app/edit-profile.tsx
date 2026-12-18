
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, loading, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setGender(user.gender || '');
      setDateOfBirth(user.dateOfBirth || '');
      setPhone(user.phone || '');
      setAvatarUrl(user.avatarUrl || null);
    }
  }, [user]);

  // ĐỔI ẢNH ĐẠI DIỆN
  const changeAvatar = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Cần cấp quyền',
          'Vui lòng cho phép truy cập thư viện ảnh.'
        );
        return;
      }

     const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.55,
        base64: true,
      });

     const selectedAsset = result.assets?.[0];

if (result.canceled || !selectedAsset?.base64) {
  return;
}

      setSavingAvatar(true);

   const image = `data:image/jpeg;base64,${selectedAsset.base64}`;

      await updateProfile({ avatarUrl: image });

      setAvatarUrl(image);

      Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện.');
    } catch (error: any) {
      Alert.alert(
        'Lỗi',
        error.message || 'Không thể cập nhật ảnh.'
      );
    } finally {
      setSavingAvatar(false);
    }
  };

  // LƯU THÔNG TIN HỒ SƠ
  const saveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập họ tên.');
      return;
    }

    if (bio.length > 300) {
      Alert.alert('Thông báo', 'Tiểu sử tối đa 300 ký tự.');
      return;
    }

    if (
      dateOfBirth.trim() &&
      !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim())
    ) {
      Alert.alert(
        'Thông báo',
        'Ngày sinh phải có dạng YYYY-MM-DD. Ví dụ: 2005-12-17.'
      );
      return;
    }

    if (
      phone.trim() &&
      !/^[0-9+\-\s]{7,20}$/.test(phone.trim())
    ) {
      Alert.alert('Thông báo', 'Số điện thoại không hợp lệ.');
      return;
    }

    try {
      setSaving(true);

      await updateProfile({
        name: name.trim(),
        bio: bio.trim(),
        gender,
        dateOfBirth: dateOfBirth.trim(),
        phone: phone.trim(),
      });

      Alert.alert(
        'Thành công',
        'Thông tin hồ sơ đã được cập nhật.',
        [
          {
            text: 'Đồng ý',
            onPress: () => router.replace('/profile' as any),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Không thể lưu',
        error.message || 'Vui lòng thử lại.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#3B6A83" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loading}>
        <Text>Vui lòng đăng nhập để chỉnh sửa hồ sơ.</Text>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace('/login' as any)}
        >
          <Text style={styles.buttonText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace('/profile' as any)}
          style={{ marginRight: 12 }}
        >
          <Ionicons name="arrow-back" size={27} color="white" />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Chỉnh sửa hồ sơ</Text>
          <Text style={styles.headerSub}>
            Cập nhật thông tin cá nhân
          </Text>
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ẢNH ĐẠI DIỆN */}
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={changeAvatar}
            disabled={savingAvatar}
          >
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={55} color="white" />
              </View>
            )}

            <View style={styles.cameraButton}>
              <Ionicons name="camera" size={18} color="white" />
            </View>
          </TouchableOpacity>

          <Text style={styles.avatarHint}>
            {savingAvatar
              ? 'Đang cập nhật ảnh...'
              : 'Nhấn để đổi ảnh đại diện'}
          </Text>
        </View>

        {/* THÔNG TIN CÁ NHÂN */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Thông tin cá nhân
          </Text>

          <Text style={styles.label}>Họ và tên *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Nhập họ và tên"
            maxLength={100}
          />

          <Text style={styles.label}>Email</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {user.email}
            </Text>

            <Ionicons
              name="lock-closed-outline"
              size={18}
              color="#999"
            />
          </View>

          <Text style={styles.label}>Tiểu sử</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={setBio}
            placeholder="Giới thiệu đôi chút về bạn..."
            multiline
            maxLength={300}
            textAlignVertical="top"
          />

          <Text style={styles.counter}>
            {bio.length}/300
          </Text>

          <Text style={styles.label}>Giới tính</Text>
          <View style={styles.genderRow}>
            {['Nam', 'Nữ', 'Khác'].map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.genderButton,
                  gender === item && styles.genderSelected,
                ]}
                onPress={() => setGender(item)}
              >
                <Text
                  style={[
                    styles.genderText,
                    gender === item && styles.genderTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Ngày sinh</Text>
          <TextInput
            style={styles.input}
            value={dateOfBirth}
            onChangeText={setDateOfBirth}
            placeholder="YYYY-MM-DD"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <Text style={styles.hint}>
            Ví dụ: 2005-12-17
          </Text>

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Nhập số điện thoại"
            keyboardType="phone-pad"
            maxLength={20}
          />
        </View>

        {/* NÚT LƯU */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveProfile}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons
                name="save-outline"
                size={21}
                color="white"
              />
              <Text style={styles.buttonText}>
                LƯU THAY ĐỔI
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* NÚT VỀ TRANG CHỦ */}
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace('/' as any)}
        >
          <Ionicons
            name="home-outline"
            size={20}
            color="#3B6A83"
          />
          <Text style={styles.homeText}>
            Quay lại trang chủ
          </Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  header: {
    backgroundColor: '#3B6A83',
    paddingTop: 55,
    paddingBottom: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSub: {
  color: '#DCE8EE',
  fontSize: 13,
  marginTop: 4,
},
  content: {
    paddingBottom: 20,
  },
  avatarSection: {
    alignItems: 'center',
    padding: 25,
  },
  avatarContainer: {
    width: 115,
    height: 115,
  },
  avatar: {
    width: 115,
    height: 115,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    flex: 1,
    borderRadius: 60,
    backgroundColor: '#3B6A83',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButton: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: '#E28B65',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  avatarHint: {
    color: '#777',
    marginTop: 12,
  },
  card: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 18,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#3B6A83',
    marginBottom: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#F7F8FA',
    borderWidth: 1,
    borderColor: '#E2E5E8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#222',
  },
  readOnlyInput: {
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readOnlyText: {
    color: '#777',
    fontSize: 15,
  },
  bioInput: {
    height: 100,
  },
  counter: {
    textAlign: 'right',
    color: '#999',
    fontSize: 12,
    marginTop: 5,
  },
  hint: {
    color: '#999',
    fontSize: 12,
    marginTop: 5,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
  },
  genderButton: {
    flex: 1,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D5DDE2',
    alignItems: 'center',
  },
  genderSelected: {
    backgroundColor: '#3B6A83',
    borderColor: '#3B6A83',
  },
  genderText: {
    color: '#555',
    fontWeight: '600',
  },
  genderTextSelected: {
    color: 'white',
  },
  saveButton: {
    backgroundColor: '#3B6A83',
    marginHorizontal: 16,
    marginTop: 5,
    height: 55,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  homeButton: {
    marginHorizontal: 16,
    marginTop: 14,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3B6A83',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  homeText: {
    color: '#3B6A83',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
