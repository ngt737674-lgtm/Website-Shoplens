
import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';

type Props = {
  visible: boolean;
  name: string;
  price: number;
  images: any[]; // mỗi ảnh là một loại
  variantNames?: string[]; // tên từng loại (tuỳ chọn)
  initialVariant?: number; // loại đang xem ở trang chi tiết
  onClose: () => void;
  onConfirm: (variantIndex: number, qty: number) => void;
};

const money = (v: number) => v.toLocaleString('vi-VN') + 'đ';

export default function QuantitySheet({
  visible,
  name,
  price,
  images,
  variantNames,
  initialVariant = 0,
  onClose,
  onConfirm,
}: Props) {
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(initialVariant);

  useEffect(() => {
    if (visible) {
      setQty(1);
      setVariant(initialVariant);
    }
  }, [visible, initialVariant]);

  const hasVariants = images.length > 1;
  const variantLabel = variantNames?.[variant] ?? `Loại ${variant + 1}`;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.top}>
          <Image source={images[variant]} style={s.mainImg} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={s.title} numberOfLines={2}>{name}</Text>
            <Text style={s.price}>{money(price)}</Text>
            {hasVariants && <Text style={s.variantText}>Đã chọn: {variantLabel}</Text>}
          </View>
        </View>

        {hasVariants && (
          <>
            <Text style={s.label}>Chọn loại</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 8 }}>
              {images.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setVariant(idx)}
                  style={[s.thumbWrap, variant === idx && s.thumbOn]}
                >
                  <Image source={img} style={s.thumb} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <View style={s.row}>
          <Text style={s.label}>Số lượng</Text>
          <View style={s.stepper}>
            <TouchableOpacity style={s.btn} onPress={() => setQty(q => Math.max(1, q - 1))}>
              <Text style={s.btnText}>−</Text>
            </TouchableOpacity>
            <Text style={s.qty}>{qty}</Text>
            <TouchableOpacity style={s.btn} onPress={() => setQty(q => q + 1)}>
              <Text style={s.btnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={s.confirm} onPress={() => onConfirm(variant, qty)}>
          <Text style={s.confirmText}>THÊM VÀO GIỎ • {money(price * qty)}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: 'white', padding: 20, paddingBottom: 32, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  mainImg: { width: 84, height: 84, borderRadius: 12 },
  title: { fontSize: 14, fontWeight: '700', color: '#45677D' },
  price: { fontSize: 20, fontWeight: 'bold', color: '#579BC2', marginTop: 4 },
  variantText: { color: '#7898AA', fontSize: 13, marginTop: 2 },
  label: { fontSize: 16, color: '#45677D', fontWeight: '600' },
  thumbWrap: { borderWidth: 2, borderColor: '#E3EEF5', borderRadius: 12, padding: 2 },
  thumbOn: { borderColor: '#579BC2' },
  thumb: { width: 64, height: 64, borderRadius: 9 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 18 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  btn: { width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: '#C9E1EF', alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 20, color: '#579BC2' },
  qty: { fontSize: 18, minWidth: 24, textAlign: 'center', color: '#45677D' },
  confirm: { backgroundColor: '#83BBDD', borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  confirmText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});