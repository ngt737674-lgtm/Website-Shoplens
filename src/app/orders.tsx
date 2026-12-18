
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useShop, OrderStatus, CartItem } from '@/context/ShopContext';

const money = (v: number) => v.toLocaleString('vi-VN') + 'đ';

const statusLabel: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  packing: 'Chờ lấy hàng',
  shipping: 'Đang giao',
  done: 'Đã giao',
};

const filters: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ xác nhận' },
  { key: 'packing', label: 'Chờ lấy hàng' },
  { key: 'shipping', label: 'Đang giao' },
  { key: 'done', label: 'Đã giao' },
];

type ReviewTarget = {
  orderId: string;
  product: CartItem;
  userName: string;
};

export default function OrdersScreen() {
  const router = useRouter();
  const { status } = useLocalSearchParams<{ status?: string }>();

  const {
    orders,
    refreshOrders,
    addReview,
    hasReviewed,
  } = useShop();

  useFocusEffect(useCallback(() => {
    refreshOrders().catch(error => console.warn('Tải đơn hàng:', error.message));
  }, [refreshOrders]));

  const [filter, setFilter] = useState<'all' | OrderStatus>(
    status === 'pending' ||
    status === 'packing' ||
    status === 'shipping' ||
    status === 'done'
      ? status
      : 'all'
  );

  const [reviewVisible, setReviewVisible] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const list = orders.filter(
    o => filter === 'all' || o.status === filter
  );

  // Mở cửa sổ đánh giá
  const openReview = (orderId: string, product: CartItem, userName: string) => {
    if (hasReviewed(orderId, product.id)) {
      Alert.alert('Thông báo', 'Bạn đã đánh giá sản phẩm này rồi.');
      return;
    }

    setReviewTarget({ orderId, product, userName });
    setRating(5);
    setComment('');
    setReviewImages([]);
    setReviewVisible(true);
  };

  // Chọn ảnh từ thư viện
  const choosePhotos = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Cần cấp quyền',
          'Vui lòng cấp quyền truy cập thư viện ảnh để chọn hình.'
        );
        return;
      }

      const remaining = 5 - reviewImages.length;

      if (remaining <= 0) {
        Alert.alert('Thông báo', 'Bạn chỉ được chọn tối đa 5 ảnh.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.8,
      });

      if (!result.canceled) {
        const selected = result.assets.map(asset => asset.uri);

        setReviewImages(prev =>
          [...prev, ...selected].slice(0, 5)
        );
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mở thư viện ảnh.');
    }
  };

  // Chụp ảnh bằng camera
  const takePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Cần cấp quyền',
          'Vui lòng cấp quyền camera để chụp ảnh.'
        );
        return;
      }

      if (reviewImages.length >= 5) {
        Alert.alert('Thông báo', 'Bạn chỉ được thêm tối đa 5 ảnh.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setReviewImages(prev => [
          ...prev,
          result.assets[0].uri,
        ]);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mở camera.');
    }
  };

  // Chọn nguồn ảnh
  const showImageOptions = () => {
    Alert.alert('Thêm hình ảnh', 'Bạn muốn lấy ảnh từ đâu?', [
      {
        text: 'Chụp ảnh',
        onPress: takePhoto,
      },
      {
        text: 'Thư viện ảnh',
        onPress: choosePhotos,
      },
      {
        text: 'Hủy',
        style: 'cancel',
      },
    ]);
  };

  // Xóa ảnh đã chọn
  const removeImage = (index: number) => {
    setReviewImages(prev =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Gửi đánh giá
  const submitReview = () => {
    if (!reviewTarget) return;

    if (rating < 1 || rating > 5) {
      Alert.alert('Thông báo', 'Vui lòng chọn số sao đánh giá.');
      return;
    }

    if (!comment.trim() && reviewImages.length === 0) {
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập nhận xét hoặc thêm hình ảnh.'
      );
      return;
    }

    setSaving(true);

    const success = addReview({
      orderId: reviewTarget.orderId,
      productId: reviewTarget.product.id,
      productName: reviewTarget.product.name,
      userName: reviewTarget.userName || 'Khách hàng',
      rating,
      comment: comment.trim(),
      images: reviewImages,
    });

    setSaving(false);

    if (success) {
      setReviewVisible(false);
      setReviewTarget(null);
      setComment('');
      setReviewImages([]);
      setRating(5);

      Alert.alert(
        'Đánh giá thành công',
        'Cảm ơn bạn đã chia sẻ trải nghiệm mua hàng!'
      );
    } else {
      Alert.alert(
        'Không thể đánh giá',
        'Đơn hàng chưa giao hoặc sản phẩm này đã được đánh giá.'
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={27} color="#477D9B" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Đơn đã đặt</Text>

        <View style={{ width: 27 }} />
      </View>

      {/* BỘ LỌC */}
      <View style={styles.chipsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.chip,
                filter === f.key && styles.chipActive,
              ]}
              onPress={() => setFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  filter === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* DANH SÁCH ĐƠN HÀNG */}
      <FlatList
        data={list}
        keyExtractor={o => o.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons
              name="receipt-outline"
              size={64}
              color="#9BB4C2"
            />
            <Text style={styles.emptyText}>
              Chưa có đơn hàng nào
            </Text>
          </View>
        }
        renderItem={({ item: order }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View>
                <Text style={styles.orderId}>#{order.id}</Text>
                <Text style={styles.orderDate}>
                  {order.createdAt}
                </Text>
              </View>

              <Text style={styles.statusText}>
                {statusLabel[order.status]}
              </Text>
            </View>

            {/* SẢN PHẨM TRONG ĐƠN */}
            {order.items.map((item, index) => {
              const reviewed = hasReviewed(order.id, item.id);

              return (
                <View
                  key={`${order.id}-${item.key}-${index}`}
                  style={styles.productBlock}
                >
                  <View style={styles.itemRow}>
                    <Image
                      source={item.image}
                      style={styles.itemImage}
                    />

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {item.name}
                      </Text>

                      {item.variant ? (
                        <Text style={styles.itemSub}>
                          Phân loại: {item.variant}
                        </Text>
                      ) : null}

                      <Text style={styles.itemSub}>
                        {money(item.price)} × {item.quantity}
                      </Text>
                    </View>
                  </View>

                  {/* NÚT ĐÁNH GIÁ */}
                  {order.status === 'done' && (
                    <View style={styles.reviewButtonRow}>
                      {reviewed ? (
                        <View style={styles.reviewedButton}>
                          <Ionicons
                            name="checkmark-circle"
                            size={16}
                            color="#65A88A"
                          />
                          <Text style={styles.reviewedText}>
                            Đã đánh giá
                          </Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={styles.reviewButton}
                          onPress={() =>
                            openReview(
                              order.id,
                              item,
                              order.shippingInfo.name
                            )
                          }
                        >
                          <Ionicons
                            name="star-outline"
                            size={16}
                            color="white"
                          />
                          <Text style={styles.reviewButtonText}>
                            Đánh giá sản phẩm
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })}

            {/* TỔNG TIỀN VÀ TRẠNG THÁI */}
            <View style={styles.cardBottom}>
              <Text style={styles.total}>
                Tổng: {money(order.total)}
              </Text>

            </View>
          </View>
        )}
      />

      {/* MODAL ĐÁNH GIÁ */}
      <Modal
        visible={reviewVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Đánh giá sản phẩm
              </Text>

              <TouchableOpacity
                onPress={() => setReviewVisible(false)}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color="#7898AA"
                />
              </TouchableOpacity>
            </View>

            {reviewTarget && (
              <Text style={styles.modalProductName} numberOfLines={2}>
                {reviewTarget.product.name}
              </Text>
            )}

            <Text style={styles.fieldTitle}>
              Chất lượng sản phẩm
            </Text>

            {/* CHỌN SAO */}
            <View style={styles.starPicker}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starTouch}
                >
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={35}
                    color="#F4B942"
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.ratingLabel}>
              {rating === 5
                ? 'Tuyệt vời'
                : rating === 4
                ? 'Rất tốt'
                : rating === 3
                ? 'Bình thường'
                : rating === 2
                ? 'Chưa tốt'
                : 'Không hài lòng'}
            </Text>

            {/* BÌNH LUẬN */}
            <Text style={styles.fieldTitle}>
              Nhận xét của bạn
            </Text>

            <TextInput
              style={styles.commentInput}
              placeholder="Chia sẻ cảm nhận về sản phẩm..."
              placeholderTextColor="#A3BDCC"
              multiline
              textAlignVertical="top"
              value={comment}
              onChangeText={setComment}
              maxLength={1000}
            />

            <Text style={styles.charCount}>
              {comment.length}/1000
            </Text>

            {/* HÌNH ẢNH */}
            <View style={styles.photoHeader}>
              <Text style={styles.fieldTitle}>
                Hình ảnh sản phẩm
              </Text>
              <Text style={styles.photoLimit}>
                {reviewImages.length}/5 ảnh
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.photoList}
            >
              {reviewImages.map((uri, index) => (
                <View
                  key={`${uri}-${index}`}
                  style={styles.previewBox}
                >
                  <Image
                    source={{ uri }}
                    style={styles.previewImage}
                  />

                  <TouchableOpacity
                    style={styles.removePhoto}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons
                      name="close"
                      size={15}
                      color="white"
                    />
                  </TouchableOpacity>
                </View>
              ))}

              {reviewImages.length < 5 && (
                <TouchableOpacity
                  style={styles.addPhotoButton}
                  onPress={showImageOptions}
                >
                  <Ionicons
                    name="camera-outline"
                    size={27}
                    color="#70A9C9"
                  />
                  <Text style={styles.addPhotoText}>
                    Thêm ảnh
                  </Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            {/* GỬI ĐÁNH GIÁ */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                saving && { opacity: 0.7 },
              ]}
              disabled={saving}
              onPress={submitReview}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitButtonText}>
                  GỬI ĐÁNH GIÁ
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FCFF',
  },
  header: {
    paddingTop: 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#477D9B',
  },
  chipsWrap: {
    backgroundColor: 'white',
    paddingBottom: 12,
    paddingLeft: 4,
  },
  chip: {
    backgroundColor: '#EDF6FB',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    marginLeft: 10,
  },
  chipActive: {
    backgroundColor: '#85BDE0',
  },
  chipText: {
    color: '#7396AB',
    fontSize: 13,
  },
  chipTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: 80,
    gap: 14,
  },
  emptyText: {
    color: '#7898AA',
    fontSize: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  orderId: {
    color: '#45677D',
    fontWeight: 'bold',
  },
  orderDate: {
    color: '#8EADBF',
    fontSize: 12,
    marginTop: 2,
  },
  statusText: {
    color: '#579BC2',
    fontWeight: 'bold',
    fontSize: 13,
  },
  productBlock: {
    paddingBottom: 10,
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5F8',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  itemName: {
    color: '#45677D',
    fontSize: 12,
  },
  itemSub: {
    color: '#7898AA',
    fontSize: 12,
    marginTop: 3,
  },
  reviewButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 9,
  },
  reviewButton: {
    backgroundColor: '#83BBDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  reviewedButton: {
    backgroundColor: '#EFF8F2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  reviewedText: {
    color: '#65A88A',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardBottom: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF4F8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: {
    color: '#579BC2',
    fontWeight: 'bold',
    fontSize: 15,
  },
  demoBtn: {
    borderWidth: 1,
    borderColor: '#83BBDD',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  demoText: {
    color: '#579BC2',
    fontSize: 11,
  },

  // MODAL ĐÁNH GIÁ
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 22,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#477D9B',
  },
  modalProductName: {
    color: '#7898AA',
    fontSize: 12,
    marginTop: 12,
    lineHeight: 18,
  },
  fieldTitle: {
    color: '#45677D',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 17,
    marginBottom: 9,
  },
  starPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 5,
  },
  starTouch: {
    padding: 3,
  },
  ratingLabel: {
    textAlign: 'center',
    color: '#D6A33D',
    fontWeight: 'bold',
    marginTop: 5,
  },
  commentInput: {
    height: 100,
    backgroundColor: '#F4F9FC',
    borderWidth: 1,
    borderColor: '#E2EEF5',
    borderRadius: 12,
    padding: 12,
    color: '#45677D',
    fontSize: 13,
  },
  charCount: {
    textAlign: 'right',
    color: '#A3BDCC',
    fontSize: 10,
    marginTop: 5,
  },
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoLimit: {
    color: '#9BB4C2',
    fontSize: 11,
  },
  photoList: {
    marginTop: 3,
  },
  previewBox: {
    width: 78,
    height: 78,
    marginRight: 10,
    position: 'relative',
  },
  previewImage: {
    width: 78,
    height: 78,
    borderRadius: 10,
  },
  removePhoto: {
    position: 'absolute',
    right: -5,
    top: -5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E56D6D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoButton: {
    width: 78,
    height: 78,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#83BBDD',
    backgroundColor: '#F4FAFD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    color: '#70A9C9',
    fontSize: 10,
    marginTop: 3,
  },
  submitButton: {
    backgroundColor: '#83BBDD',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
