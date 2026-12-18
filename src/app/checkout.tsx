
import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useLocalSearchParams,
  useRouter,
  useFocusEffect,
} from 'expo-router';
import { useShop, PaymentMethod } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.134:3000';

const BANK_QR = require('../../assets/images/bank-qr.jpg');
const MOMO_QR = require('../../assets/images/momo-qr.jpg');

const money = (v: number) => v.toLocaleString('vi-VN') + 'đ';

type Voucher = {
  code: string;
  label: string;
  type: 'amount' | 'percent' | 'ship';
  value: number;
  min: number;
  max?: number;
};

type AddressItem = {
  _id: string;
  recipient: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  isDefault: boolean;
};

const VOUCHERS: Voucher[] = [
  {
    code: 'GIAM20K',
    label: 'Giảm 20.000đ cho đơn từ 150.000đ',
    type: 'amount',
    value: 20000,
    min: 150000,
  },
  {
    code: 'SALE10',
    label: 'Giảm 10%, tối đa 30.000đ',
    type: 'percent',
    value: 10,
    min: 0,
    max: 30000,
  },
  {
    code: 'FREESHIP',
    label: 'Miễn phí vận chuyển',
    type: 'ship',
    value: 0,
    min: 0,
  },
];

const PAYMENTS: {
  id: PaymentMethod;
  label: string;
  icon: any;
}[] = [
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng (COD)',
    icon: 'cash-outline',
  },
  {
    id: 'bank',
    label: 'Chuyển khoản ngân hàng',
    icon: 'card-outline',
  },
  {
    id: 'momo',
    label: 'Ví MoMo',
    icon: 'wallet-outline',
  },
];

const SHIPPING_FEE = 25000;
const FREE_SHIP_FROM = 300000;

export default function CheckoutScreen() {
  const router = useRouter();
  const { ids } = useLocalSearchParams<{ ids: string }>();

  const { cart, placeOrder } = useShop();
  const { user, token } = useAuth();

  const idList = useMemo(
    () => (ids ?? '').split(',').filter(Boolean),
    [ids]
  );

  const items = useMemo(
    () => cart.filter(i => idList.includes(i.key)),
    [cart, idList]
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [loadingAddress, setLoadingAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cod');
  const [voucher, setVoucher] = useState<Voucher | null>(null);
  const [showVouchers, setShowVouchers] = useState(false);

  // TỰ TẢI ĐỊA CHỈ MẶC ĐỊNH
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadAddress = async () => {
        if (!token) {
          setName(user?.name || '');
          return;
        }

        try {
          setLoadingAddress(true);

          const response = await fetch(`${API_URL}/api/addresses`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/json',
            },
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.message || 'Không tải được địa chỉ giao hàng.'
            );
          }

          if (!active) return;

          const list: AddressItem[] = Array.isArray(data)
            ? data
            : data.addresses ?? [];

          const defaultAddress =
            list.find(item => item.isDefault) ?? list[0];

          if (defaultAddress) {
            setName(defaultAddress.recipient || user?.name || '');
            setPhone(defaultAddress.phone || '');

            setAddress(
              [
                defaultAddress.address,
                defaultAddress.ward,
                defaultAddress.district,
                defaultAddress.city,
              ]
                .filter(Boolean)
                .join(', ')
            );
          } else {
            setName(user?.name || '');
            setPhone('');
            setAddress('');
          }
        } catch (error: any) {
          if (active) {
            Alert.alert(
              'Thông báo',
              error.message || 'Không tải được địa chỉ giao hàng.'
            );
          }
        } finally {
          if (active) {
            setLoadingAddress(false);
          }
        }
      };

      loadAddress();

      return () => {
        active = false;
      };
    }, [token, user?.name])
  );

  // TÍNH TIỀN
  const subtotal = items.reduce(
    (s, i) => s + i.price * i.quantity,
    0
  );

  const baseShip =
    subtotal === 0 || subtotal >= FREE_SHIP_FROM
      ? 0
      : SHIPPING_FEE;

  const { shippingFee, discount } = useMemo(() => {
    let shippingFee = baseShip;
    let discount = 0;

    if (voucher && subtotal >= voucher.min) {
      if (voucher.type === 'amount') {
        discount = voucher.value;
      }

      if (voucher.type === 'percent') {
        discount = Math.min(
          (subtotal * voucher.value) / 100,
          voucher.max ?? Infinity
        );
      }

      if (voucher.type === 'ship') {
        shippingFee = 0;
      }
    }

    return {
      shippingFee,
      discount: Math.min(Math.round(discount), subtotal),
    };
  }, [voucher, subtotal, baseShip]);

  const total = subtotal + shippingFee - discount;

  // CHỌN VOUCHER
  const pickVoucher = (v: Voucher) => {
    if (subtotal < v.min) {
      Alert.alert(
        'Chưa đủ điều kiện',
        `Đơn tối thiểu ${money(v.min)} để dùng mã này.`
      );
      return;
    }

    setVoucher(v);
    setShowVouchers(false);
  };

  // ĐẶT HÀNG
  const submit = async (confirmedPayment = false) => {
    if (submitting) return;

    if (
      (payment === 'bank' || payment === 'momo') &&
      !confirmedPayment
    ) {
      Alert.alert(
        'Chưa xác nhận thanh toán',
        'Vui lòng quét mã QR và nhấn XÁC NHẬN ĐÃ THANH TOÁN bên dưới mã QR.'
      );
      return;
    }

    if (!user || !token) {
      Alert.alert(
        'Thông báo',
        'Vui lòng đăng nhập trước khi đặt hàng.'
      );
      return;
    }

    if (items.length === 0 || idList.length === 0) {
      Alert.alert(
        'Giỏ hàng trống',
        'Vui lòng quay lại giỏ hàng và chọn sản phẩm.'
      );
      return;
    }

    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập họ tên, số điện thoại và địa chỉ giao hàng.'
      );
      return;
    }

    if (!/^(0|\+84)\d{9}$/.test(phone.trim())) {
      Alert.alert(
        'Số điện thoại không hợp lệ',
        'Ví dụ: 0901234567'
      );
      return;
    }

    if (!Number.isFinite(total) || total < 0) {
      Alert.alert(
        'Lỗi thanh toán',
        'Tổng tiền đơn hàng không hợp lệ.'
      );
      return;
    }

    try {
      setSubmitting(true);

      const order = await placeOrder({
        ids: idList,
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim(),
        voucherCode: voucher?.code ?? null,
        paymentMethod: payment,
        subtotal,
        shippingFee,
        discount,
        total,
      });

      if (!order) {
        Alert.alert(
          'Đặt hàng thất bại',
          'Không tạo được đơn hàng. Vui lòng kiểm tra đăng nhập và giỏ hàng.'
        );
        return;
      }

      Alert.alert(
        'Đặt hàng thành công',
        `Mã đơn ${order.id}`,
        [
          {
            text: 'Xem đơn hàng',
            onPress: () => router.replace('/orders' as any),
          },
        ]
      );
    } catch (error: any) {
      console.error('LỖI ĐẶT HÀNG:', error);

      Alert.alert(
        'Đặt hàng thất bại',
        error?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // GIAO DIỆN
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons
            name="arrow-back"
            size={27}
            color="#477D9B"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Thanh toán</Text>

        <View style={{ width: 27 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          gap: 12,
          paddingBottom: 130,
        }}
      >
        {/* ĐỊA CHỈ GIAO HÀNG */}
        <View style={styles.box}>
          <View style={styles.rowBetween}>
            <Text style={styles.section}>
              Địa chỉ giao hàng
            </Text>

            <TouchableOpacity
              onPress={() => router.push('/addresses' as any)}
            >
              <Text style={styles.link}>Thay đổi ›</Text>
            </TouchableOpacity>
          </View>

          {loadingAddress && (
            <Text style={{ color: '#7898AA' }}>
              Đang tải địa chỉ...
            </Text>
          )}

          <TextInput
            style={styles.input}
            placeholder="Họ và tên"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Số điện thoại"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
            multiline
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* SẢN PHẨM */}
        <View style={styles.box}>
          <Text style={styles.section}>
            Sản phẩm ({items.length})
          </Text>

          {items.map(i => (
            <View key={i.key} style={styles.item}>
              <Image
                source={i.image}
                style={styles.thumb}
              />

              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text
                  numberOfLines={2}
                  style={styles.itemName}
                >
                  {i.name}
                </Text>

                {i.variant ? (
                  <Text style={styles.itemVariant}>
                    Loại: {i.variant}
                  </Text>
                ) : null}

                <Text style={styles.itemPrice}>
                  {money(i.price)} x{i.quantity}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* VOUCHER */}
        <View style={styles.box}>
          <TouchableOpacity
            style={styles.rowBetween}
            onPress={() => setShowVouchers(v => !v)}
          >
            <Text style={styles.section}>
              Voucher của shop
            </Text>

            <Text style={styles.link}>
              {voucher ? voucher.code : 'Chọn voucher'} ›
            </Text>
          </TouchableOpacity>

          {showVouchers && (
            <View style={{ gap: 8, marginTop: 4 }}>
              {VOUCHERS.map(v => (
                <TouchableOpacity
                  key={v.code}
                  style={[
                    styles.voucher,
                    voucher?.code === v.code && styles.voucherOn,
                  ]}
                  onPress={() => pickVoucher(v)}
                >
                  <Text style={styles.voucherCode}>
                    {v.code}
                  </Text>

                  <Text style={styles.voucherLabel}>
                    {v.label}
                  </Text>
                </TouchableOpacity>
              ))}

              {voucher && (
                <TouchableOpacity
                  onPress={() => setVoucher(null)}
                >
                  <Text style={styles.removeVoucher}>
                    Bỏ chọn voucher
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* LỜI NHẮN */}
        <View style={styles.box}>
          <Text style={styles.section}>
            Lời nhắn cho shop
          </Text>

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Ví dụ: độ cận, giao giờ hành chính..."
            multiline
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* PHƯƠNG THỨC THANH TOÁN */}
        <View style={styles.box}>
          <Text style={styles.section}>
            Phương thức thanh toán
          </Text>

          {PAYMENTS.map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.pay}
              onPress={() => setPayment(p.id)}
            >
              <Ionicons
                name={p.icon}
                size={22}
                color="#579BC2"
              />

              <Text style={styles.payLabel}>
                {p.label}
              </Text>

              <Ionicons
                name={
                  payment === p.id
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={22}
                color="#579BC2"
              />
            </TouchableOpacity>
          ))}

          {/* QR NGÂN HÀNG */}
          {payment === 'bank' && (
            <View style={styles.qrContainer}>
              <Text style={styles.qrTitle}>
                Quét mã QR để chuyển khoản ngân hàng
              </Text>

              <Image
                source={BANK_QR}
                style={styles.qrImage}
                resizeMode="contain"
              />

              <Text style={styles.qrAmount}>
                Số tiền: {money(total)}
              </Text>

              <TouchableOpacity
                style={styles.confirmPaymentBtn}
                onPress={() => submit(true)}
                disabled={submitting}
              >
                <Text style={styles.confirmPaymentText}>
                  {submitting
                    ? 'ĐANG XỬ LÝ...'
                    : 'XÁC NHẬN ĐÃ THANH TOÁN'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* QR MOMO */}
          {payment === 'momo' && (
            <View style={styles.qrContainer}>
              <Text style={styles.qrTitle}>
                Quét mã QR để thanh toán MoMo
              </Text>

              <Image
                source={MOMO_QR}
                style={styles.qrImage}
                resizeMode="contain"
              />

              <Text style={styles.qrAmount}>
                Số tiền: {money(total)}
              </Text>

              <TouchableOpacity
                style={styles.confirmPaymentBtn}
                onPress={() => submit(true)}
                disabled={submitting}
              >
                <Text style={styles.confirmPaymentText}>
                  {submitting
                    ? 'ĐANG XỬ LÝ...'
                    : 'XÁC NHẬN ĐÃ THANH TOÁN'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* CHI TIẾT THANH TOÁN */}
        <View style={styles.box}>
          <Text style={styles.section}>
            Chi tiết thanh toán
          </Text>

          <Line
            label="Tổng tiền hàng"
            value={money(subtotal)}
          />

          <Line
            label="Phí vận chuyển"
            value={money(baseShip)}
          />

          {baseShip > shippingFee && (
            <Line
              label="Giảm phí vận chuyển"
              value={'-' + money(baseShip - shippingFee)}
              green
            />
          )}

          {discount > 0 && (
            <Line
              label="Voucher giảm giá"
              value={'-' + money(discount)}
              green
            />
          )}

          <View style={styles.divider} />

          <Line
            label="Tổng thanh toán"
            value={money(total)}
            bold
          />

          {baseShip > 0 && (
            <Text style={styles.hint}>
              Miễn phí vận chuyển cho đơn từ {money(FREE_SHIP_FROM)}
            </Text>
          )}
        </View>
      </ScrollView>

      {/* NÚT ĐẶT HÀNG */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>
            Tổng thanh toán
          </Text>

          <Text style={styles.totalValue}>
            {money(total)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.primaryBtn,
            submitting && { opacity: 0.6 },
          ]}
          onPress={() => submit()}
          disabled={submitting}
        >
          <Text style={styles.primaryText}>
            {submitting ? 'ĐANG ĐẶT HÀNG...' : 'ĐẶT HÀNG'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Line({
  label,
  value,
  bold,
  green,
}: {
  label: string;
  value: string;
  bold?: boolean;
  green?: boolean;
}) {
  return (
    <View style={styles.rowBetween}>
      <Text
        style={{
          color: '#7898AA',
          fontWeight: bold ? 'bold' : 'normal',
        }}
      >
        {label}
      </Text>

      <Text
        style={{
          color: green ? '#2E9E6B' : '#45677D',
          fontWeight: bold ? 'bold' : '600',
          fontSize: bold ? 18 : 15,
        }}
      >
        {value}
      </Text>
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

  box: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },

  section: {
    fontWeight: 'bold',
    color: '#477D9B',
    fontSize: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: '#C9E1EF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#45677D',
  },

  multiline: {
    height: 72,
    textAlignVertical: 'top',
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  thumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },

  itemName: {
    color: '#45677D',
    fontWeight: '600',
    fontSize: 13,
  },

  itemVariant: {
    color: '#7898AA',
    fontSize: 12,
    marginTop: 2,
  },

  itemPrice: {
    color: '#5B9BC0',
    marginTop: 4,
    fontWeight: '600',
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  link: {
    color: '#579BC2',
    fontWeight: '600',
  },

  voucher: {
    borderWidth: 1,
    borderColor: '#C9E1EF',
    borderRadius: 10,
    padding: 10,
  },

  voucherOn: {
    borderColor: '#579BC2',
    backgroundColor: '#EEF7FC',
  },

  voucherCode: {
    fontWeight: 'bold',
    color: '#45677D',
  },

  voucherLabel: {
    color: '#7898AA',
    fontSize: 13,
    marginTop: 2,
  },

  removeVoucher: {
    color: '#E5533D',
    textAlign: 'center',
    paddingVertical: 4,
  },

  pay: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },

  payLabel: {
    flex: 1,
    marginLeft: 10,
    color: '#45677D',
  },

  qrContainer: {
    alignItems: 'center',
    backgroundColor: '#F5FAFD',
    borderWidth: 1,
    borderColor: '#C9E1EF',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    gap: 10,
  },

  qrTitle: {
    color: '#477D9B',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },

  qrImage: {
    width: 230,
    height: 230,
    backgroundColor: 'white',
  },

  qrAmount: {
    color: '#579BC2',
    fontWeight: 'bold',
    fontSize: 17,
  },

  confirmPaymentBtn: {
    width: '100%',
    backgroundColor: '#2E9E6B',
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },

  confirmPaymentText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: '#EDF4F8',
    marginVertical: 4,
  },

  hint: {
    color: '#8EADBF',
    fontSize: 12,
    marginTop: 2,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#EDF4F8',
  },

  totalLabel: {
    color: '#8EADBF',
    fontSize: 12,
  },

  totalValue: {
    color: '#579BC2',
    fontSize: 21,
    fontWeight: 'bold',
  },

  primaryBtn: {
    backgroundColor: '#83BBDD',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },

  primaryText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
