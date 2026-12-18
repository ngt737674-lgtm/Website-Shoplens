import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// 8 SẢN PHẨM
const products = [
  {
    id: 1,
    name: 'MILL CREEK Lens 6 Tháng HighLight Cố Định Trục Dolly Grey Brown 14.5mm 1 Cặp',
    price: 180000,
    oldPrice: 220000,
    category: 'Brown',
    color: '#F3E2D5',
    emoji: '🤎',
    promotion: 'GIẢM 20%',
    description: 'Lens nâu tự nhiên, tạo đôi mắt long lanh, phù hợp nhiều phong cách trang điểm.',
    location: 'TP. Hồ Chí Minh',
    rating: 4.9,
    sold: 1200,
    images: [
      require('../../assets/images/SP1.1.jpg'),
      require('../../assets/images/SP1.2.jpg'),
    ],
  },
  {
    id: 2,
    name: 'Kính áp tròng TINACON, 2 chiếc 6 tháng, màu xám/nâu lens, Pearl Gray, Rebel Grey, Big Brown, Pixie Grey, lens cận thị mềm mại tự nhiên, mắt to, DIA14.5mm có độ (0-8)',
    price: 200000,
    oldPrice: 250000,
    category: 'Gray',
    color: '#E0E8EF',
    emoji: '🩶',
    promotion: 'HOT SALE',
    description: 'Lens xám thời trang, phong cách cá tính và nổi bật.',
    location: 'Bình Dương',
    rating: 4.8,
    sold: 850,
    images: [
      require('../../assets/images/SP2.1.jpg'),
      require('../../assets/images/SP2.2.jpg'),
      require('../../assets/images/SP2.3.jpg'),
      require('../../assets/images/SP2.4.jpg'),
    ],
  },
  {
    id: 3,
    name: 'Obalen, Dòng tô màu toàn bộ siêu lớn, Mắt mỹ phẩm, Gói 2 miếng, Có thể sử dụng 6 tháng, Đường kính 14,5mm, Màu ống kính Nâu / Đen / Xám, Ống kính cỡ lớn mềm, Độ 0-8',
    price: 190000,
    oldPrice: 230000,
    category: 'Green',
    color: '#E1EBDD',
    emoji: '💚',
    promotion: 'MUA 2 TẶNG 1',
    description: 'Lens xanh olive nhẹ nhàng, tự nhiên và thanh lịch.',
    location: 'TP. Hồ Chí Minh',
    rating: 4.9,
    sold: 960,
    images: [
      require('../../assets/images/SP3.1.jpg'),
      require('../../assets/images/SP3.2.jpg'),
      require('../../assets/images/SP3.3.jpg'),
      require('../../assets/images/SP3.4.jpg'),
    ],
  },
  {
    id: 4,
    name: '[Foxie] [lens moody 6 tháng - 02 chiếc] Kính áp tròng moody, 6 tháng, mẫu nâu đen tự nhiên, độ cận 0-7, độ giãn tròng 14.0 - 14. 5mm, giá 1 cặp (02 chiếc)',
    price: 170000,
    oldPrice: 210000,
    category: 'Brown',
    color: '#EBD8C7',
    emoji: '🤎',
    promotion: 'GIÁ ƯU ĐÃI',
    description: 'Lens chocolate ngọt ngào, dễ phối với nhiều kiểu makeup.',
    location: 'Đồng Nai',
    rating: 4.8,
    sold: 730,
    images: [
      require('../../assets/images/SP4.1.jpg'),
      require('../../assets/images/SP4.2.jpg'),
      require('../../assets/images/SP4.3.jpg'),
      require('../../assets/images/SP4.4.jpg'),
    ],
  },
  {
    id: 5,
    name: '【1 CẶP DÒNG 6 THÁNG 】MM M-Moment đen, nâu, xám, hồng, phong cách lai DIA 14.2-14.5mm tự nhiên, phù hợp trang điểm',
    price: 195000,
    oldPrice: 240000,
    category: 'Blue',
    color: '#DCECF7',
    emoji: '💙',
    promotion: 'NEW ARRIVAL',
    description: 'Lens xanh biển nổi bật, tạo điểm nhấn cho đôi mắt.',
    location: 'TP. Hồ Chí Minh',
    rating: 4.9,
    sold: 680,
    images: [
      require('../../assets/images/SP5.1.jpg'),
      require('../../assets/images/SP5.2.jpg'),
      require('../../assets/images/SP5.3.jpg'),
    ],
  },
  {
    id: 6,
    name: 'LENS 1 NGÀY giãn tròng LENS XOẮN kính áp tròng cận nâu tự nhiên trong veo có viền tròn mắt OLENS GLOWY TEAR',
    price: 185000,
    oldPrice: 230000,
    category: 'Gray',
    color: '#E4E8ED',
    emoji: '🩶',
    promotion: 'HOT',
    description: 'Lens xám bạc hiện đại, mang phong cách sang trọng.',
    location: 'Bình Dương',
    rating: 4.8,
    sold: 560,
    images: [
      require('../../assets/images/SP6.1.jpg'),
      require('../../assets/images/SP6.2.jpg'),
    ],
  },
  {
    id: 7,
    name: '[Giá 1 chiếc - 1 bên mắt] VIVIMOON lens 1 ngày khóa ẩm độ cận từ 0 đến 8 Mocha Brown/ Peony Pink/Caramel/Ebony Black',
    price: 155000,
    oldPrice: 200000,
    category: 'Brown',
    color: '#F3E1CE',
    emoji: '🤎',
    promotion: 'GIẢM GIÁ',
    description: 'Lens nâu mật ong dịu dàng, giúp đôi mắt thêm cuốn hút.',
    location: 'Đồng Nai',
    rating: 4.9,
    sold: 1100,
    images: [
      require('../../assets/images/SP7.1.jpg'),
      require('../../assets/images/SP7.2.jpg'),
      require('../../assets/images/SP7.3.jpg'),
    ],
  },
  {
    id: 8,
    name: '[BEST SELLER] Kính Áp Tròng CARASE 1 ngày - Lens cận nâu KIRI BROWN, NARI CHOCO, RUSS BROWN, AMIE CHOCO',
    price: 140000,
    oldPrice: 190000,
    category: 'Black',
    color: '#E4E8ED',
    emoji: '🖤',
    promotion: 'BEST SELLER',
    description: 'Lens đen tự nhiên, phù hợp sử dụng hằng ngày.',
    location: 'TP. Hồ Chí Minh',
    rating: 5.0,
    sold: 2000,
    images: [
      require('../../assets/images/SP8.1.jpg'),
      require('../../assets/images/SP8.2.jpg'),
      require('../../assets/images/SP8.3.jpg'),
    ],
  },
];

type Product = (typeof products)[number];
type ReviewFilter = 'all' | 'comment' | 'photo' | 1 | 2 | 3 | 4 | 5;

const categoryLabels: Record<string, string> = {
  All: 'Tất cả',
  Brown: 'Nâu',
  Gray: 'Xám',
  Green: 'Xanh lá',
  Blue: 'Xanh dương',
  Black: 'Đen',
};

const menuItems = [
  { name: 'Home', icon: 'home-outline', label: 'Trang chủ' },
  { name: 'Category', icon: 'grid-outline', label: 'Danh mục' },
  { name: 'Cart', icon: 'bag-outline', label: 'Giỏ hàng' },
  { name: 'Profile', icon: 'person-outline', label: 'Cá nhân' },
];

export default function HomeScreen() {
  
  const router = useRouter();
const {
  addToCart,
  cartCount,
  getProductReviews,
} = useShop();
const { user, loading } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [tab, setTab] = useState('Home');

  // CHUYỂN GIỮA TRANG CHỦ VÀ CHI TIẾT
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
const [quantity, setQuantity] = useState('1');
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  // Quay lại từ màn khác thì thanh menu sáng lại đúng tab Trang chủ
  useFocusEffect(

    useCallback(() => {
      setTab('Home');
    }, [])
  );
const productReviews = selectedProduct
  ? getProductReviews(selectedProduct.id)
  : [];

const averageRating =
  productReviews.length > 0
    ? productReviews.reduce((sum, review) => sum + review.rating, 0) /
      productReviews.length
    : 0;

const filteredReviews = productReviews.filter(review => {
  if (reviewFilter === 'all') return true;
  if (reviewFilter === 'comment') return !!review.comment.trim();
  if (reviewFilter === 'photo') return review.images.length > 0;
  return review.rating === reviewFilter;
});

const reviewFilterOptions: {
  key: ReviewFilter;
  label: string;
}[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 5, label: '5 Sao' },
  { key: 4, label: '4 Sao' },
  { key: 3, label: '3 Sao' },
  { key: 2, label: '2 Sao' },
  { key: 1, label: '1 Sao' },
  { key: 'comment', label: 'Có bình luận' },
  { key: 'photo', label: 'Có hình ảnh' },
];

const getReviewCount = (key: ReviewFilter) => {
  if (key === 'all') return productReviews.length;
  if (key === 'comment') {
    return productReviews.filter(r => !!r.comment.trim()).length;
  }
  if (key === 'photo') {
    return productReviews.filter(r => r.images.length > 0).length;
  }
  return productReviews.filter(r => r.rating === key).length;
};
  const money = (value: number) => value.toLocaleString('vi-VN') + 'đ';


  const goTab = (name: string) => {
    switch (name) {
      case 'Home':
      case 'Category': // tạm thời quay về trang chủ, nơi có lọc danh mục
        setTab(name);
        setSelectedProduct(null);
        break;
      case 'Cart':
        router.push('/cart' as any);
        break;
      case 'Profile':
        router.push('/profile' as any);
        break;
      
    }
  };

  const filtered = products.filter(
    item =>
      item.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || item.category === category)
  );

 const openProduct = (item: Product) => {
  setSelectedProduct(item);
  setSelectedImage(0);
  setQuantity('1');
};

  const bottomMenu = (
    <View style={styles.bottomMenu}>
      {menuItems.map(item => (
        <TouchableOpacity
          key={item.name}
          style={styles.menuItem}
          onPress={() => goTab(item.name)}
        >
          <View>
            <Ionicons
              name={item.icon as any}
              size={23}
              color={tab === item.name ? '#65A9D0' : '#9BB4C2'}
            />
            {item.name === 'Cart' && cartCount > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.menuText, tab === item.name && styles.menuActive]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  // TRANG CHI TIẾT SẢN PHẨM
  if (selectedProduct) {
    const related = products.filter(
      item =>
        item.id !== selectedProduct.id &&
        item.category === selectedProduct.category
    );
    const others = products.filter(
      item =>
        item.id !== selectedProduct.id &&
        item.category !== selectedProduct.category
    );

    return (
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => setSelectedProduct(null)}>
              <Ionicons name="arrow-back" size={27} color="#477D9B" />
            </TouchableOpacity>
            <Text style={styles.detailHeaderTitle}>Chi tiết sản phẩm</Text>
            <TouchableOpacity onPress={() => goTab('Cart')}>
              <Ionicons name="bag-outline" size={26} color="#477D9B" />
              {cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* ẢNH LỚN */}
          <View style={styles.mainImageBox}>
            <Image
              source={selectedProduct.images[selectedImage]}
              style={styles.mainImage}
              resizeMode="contain"
            />
            <Text style={styles.imageCounter}>
              {selectedImage + 1}/{selectedProduct.images.length}
            </Text>
          </View>

          {/* ẢNH NHỎ */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.imageList}
          >
            {selectedProduct.images.map((img, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedImage(index)}
                style={[
                  styles.thumbBox,
                  selectedImage === index && styles.thumbActive,
                ]}
              >
                <Image source={img} style={styles.thumb} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* THÔNG TIN */}
          <View style={styles.detailInfo}>
            <Text style={styles.detailName}>{selectedProduct.name}</Text>

            <Text style={styles.detailRating}>
              ⭐ {selectedProduct.rating} | Đã bán{' '}
              {selectedProduct.sold.toLocaleString('vi-VN')}
            </Text>

            <View style={styles.priceRow}>
              <Text style={styles.detailPrice}>{money(selectedProduct.price)}</Text>
              <Text style={styles.detailOldPrice}>
                {money(selectedProduct.oldPrice)}
              </Text>
            </View>

            <Text style={styles.promotion}>{selectedProduct.promotion}</Text>

            <Text style={styles.infoTitle}>Mô tả sản phẩm</Text>
            <Text style={styles.detailDescription}>{selectedProduct.description}</Text>

            <Text style={styles.infoTitle}>Thông tin giao hàng</Text>
            <Text style={styles.detailDescription}>
              📍 {selectedProduct.location}
            </Text>

           
           {/* SỐ LƯỢNG */}
<Text style={styles.infoTitle}>Số lượng</Text>

<View style={styles.quantityRow}>
  <TouchableOpacity
    style={styles.quantityButton}
    onPress={() =>
      setQuantity(String(Math.max(1, (parseInt(quantity, 10) || 1) - 1)))
    }
  >
    <Text style={styles.quantityText}>−</Text>
  </TouchableOpacity>

  <TextInput
    style={styles.quantityNumber}
    value={quantity}
    onChangeText={(value) =>
      setQuantity(value.replace(/[^0-9]/g, ''))
    }
    onBlur={() =>
      setQuantity(String(Math.max(1, parseInt(quantity, 10) || 1)))
    }
    keyboardType="number-pad"
    selectTextOnFocus
    maxLength={6}
    textAlign="center"
  />

  <TouchableOpacity
    style={styles.quantityButton}
    onPress={() =>
      setQuantity(String((parseInt(quantity, 10) || 1) + 1))
    }
  >
    <Text style={styles.quantityText}>+</Text>
  </TouchableOpacity>
</View>

            {/* HAI NÚT MUA HÀNG */}
<View style={styles.buyButtonRow}>
  {/* THÊM VÀO GIỎ */}
  <TouchableOpacity
    style={[styles.buyButton, styles.buyCartButton]}
    onPress={() => {
      const amount = Math.max(1, parseInt(quantity, 10) || 1);
      addToCart(selectedProduct, amount);
      Alert.alert('Thành công', 'Đã thêm sản phẩm vào giỏ hàng!');
    }}
  >
    <Ionicons name="bag-add-outline" size={19} color="#fff" />
    <Text style={styles.buyText}>THÊM VÀO GIỎ</Text>
  </TouchableOpacity>

  {/* MUA NGAY */}
  <TouchableOpacity
    style={[styles.buyButton, styles.buyNowButton]}
    onPress={() => {
      if (loading) {
        Alert.alert('Vui lòng chờ', 'Đang kiểm tra trạng thái đăng nhập.');
        return;
      }

      const amount = Math.max(1, parseInt(quantity, 10) || 1);
      const ids = `${selectedProduct.id}-0`;

      addToCart(selectedProduct, amount);

      if (!user) {
        Alert.alert(
          'Yêu cầu đăng nhập',
          'Bạn cần đăng nhập để tiếp tục đặt hàng.',
          [
            { text: 'Để sau', style: 'cancel' },
            {
              text: 'Đăng nhập',
              onPress: () =>
                router.push({
                  pathname: '/login' as any,
                  params: { returnTo: '/checkout', ids },
                }),
            },
            {
              text: 'Đăng ký',
              onPress: () =>
                router.push({
                  pathname: '/register' as any,
                  params: { returnTo: '/checkout', ids },
                }),
            },
          ]
        );
        return;
      }

      router.push({
        pathname: '/checkout' as any,
        params: { ids },
      });
    }}
  >
    <Ionicons name="flash-outline" size={19} color="#fff" />
    <Text style={styles.buyText}>MUA NGAY</Text>
  </TouchableOpacity>
</View>
          </View>

          {/* ĐÁNH GIÁ SẢN PHẨM */}
          <View style={styles.reviewSection}>
            <Text style={styles.reviewSectionTitle}>
              ĐÁNH GIÁ SẢN PHẨM
            </Text>

            <View style={styles.reviewSummary}>
              <View>
                <Text style={styles.reviewAverage}>
                  {averageRating.toFixed(1)}/5
                </Text>
                <Text style={styles.reviewStars}>
                  {'★'.repeat(Math.round(averageRating))}
                  {'☆'.repeat(5 - Math.round(averageRating))}
                </Text>
                <Text style={styles.reviewCountText}>
                  {productReviews.length} đánh giá
                </Text>
              </View>

              <Text style={styles.reviewSummaryHint}>
                Đánh giá từ khách hàng
              </Text>
            </View>

            {/* BỘ LỌC ĐÁNH GIÁ */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {reviewFilterOptions.map(option => (
                <TouchableOpacity
                  key={String(option.key)}
                  style={[
                    styles.reviewFilterChip,
                    reviewFilter === option.key &&
                      styles.reviewFilterChipActive,
                  ]}
                  onPress={() => setReviewFilter(option.key)}
                >
                  <Text
                    style={[
                      styles.reviewFilterText,
                      reviewFilter === option.key &&
                        styles.reviewFilterTextActive,
                    ]}
                  >
                    {option.label} ({getReviewCount(option.key)})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* DANH SÁCH ĐÁNH GIÁ */}
            {filteredReviews.length === 0 ? (
              <View style={styles.noReviewBox}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={36}
                  color="#9BB4C2"
                />
                <Text style={styles.noReviewText}>
                  {productReviews.length === 0
                    ? 'Sản phẩm chưa có đánh giá nào'
                    : 'Không có đánh giá phù hợp'}
                </Text>
              </View>
            ) : (
              filteredReviews.map(review => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewUserRow}>
                    <View style={styles.reviewAvatar}>
                      <Ionicons
                        name="person"
                        size={17}
                        color="#fff"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewUserName}>
                        {review.userName || 'Khách hàng'}
                      </Text>
                      <Text style={styles.reviewDate}>
                        {review.createdAt}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.reviewStars}>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </Text>

                  {!!review.comment?.trim() && (
                    <Text style={styles.reviewComment}>
                      {review.comment}
                    </Text>
                  )}

                  {review.images?.length > 0 && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                    >
                     {review.images.map((uri, index) => (
  <Image
    key={`${review.id}-${index}`}
    source={{ uri }}
    style={styles.reviewImage}
  />
))}
                    </ScrollView>
                  )}
                </View>
              ))
            )}
          </View>

          {/* SẢN PHẨM TƯƠNG TỰ */}
          
          <View style={styles.relatedSection}>
            {related.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, styles.relatedTitle]}>
                  Sản phẩm tương tự ♡
                </Text>
                <View style={styles.productGrid}>
                  {related.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.productCard}
                      onPress={() => openProduct(item)}
                    >
                      <Image source={item.images[0]} style={styles.productImage} />
                      <Text style={styles.productName}>{item.name}</Text>
                      <Text style={styles.price}>{money(item.price)}</Text>
                      <Text style={styles.detailRating}>⭐ {item.rating}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.sectionTitle, styles.relatedTitle]}>
              Khám phá thêm sản phẩm
            </Text>
            <View style={styles.productGrid}>
              {others.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.productCard}
                  onPress={() => openProduct(item)}
                >
                  <Image source={item.images[0]} style={styles.productImage} />
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.price}>{money(item.price)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {bottomMenu}
      </View>
    );
  }

  // TRANG CHỦ
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.smallText}>WELCOME TO</Text>
            <Text style={styles.logo}>银媚 LENS ♡</Text>
          </View>

          <TouchableOpacity style={styles.cartButton} onPress={() => goTab('Cart')}>
            <Ionicons name="bag-outline" size={25} color="#477D9B" />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={21} color="#80AFC8" />
          <TextInput
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#A3BDCC"
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerSmall}>NEW COLLECTION</Text>
            <Text style={styles.bannerTitle}>BEAUTY{'\n'}IN YOUR EYES</Text>
            <Text style={styles.bannerDesc}>Khám phá bộ sưu tập lens mới</Text>
            <Text style={styles.bannerSale}>UP TO 20% OFF ♡</Text>
          </View>
          <Text style={styles.bannerEmoji}>👁️</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <Text style={styles.more}>Khám phá ♡</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.keys(categoryLabels).map(item => (
            <TouchableOpacity
              key={item}
              style={[styles.category, category === item && styles.categoryActive]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.categoryTextActive,
                ]}
              >
                {categoryLabels[item]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản phẩm nổi bật</Text>
          <Text style={styles.more}>{filtered.length} sản phẩm</Text>
        </View>

        <View style={styles.productGrid}>
          {filtered.map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.productCard}
              onPress={() => openProduct(item)}
              activeOpacity={0.8}
            >
              <View style={[styles.productImageBox, { backgroundColor: item.color }]}>
                <Image source={item.images[0]} style={styles.productImage} />
                <View style={styles.newTag}>
                  <Text style={styles.newText}>{item.promotion}</Text>
                </View>
              </View>

              <Text style={styles.productName} numberOfLines={3}>
                {item.name}
              </Text>
              <Text style={styles.description}>{item.description}</Text>
              <Text style={styles.price}>{money(item.price)}</Text>

              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="#80ABC3" />
                <Text style={styles.locationText}>{item.location}</Text>
              </View>

              <Text style={styles.detailRating}>
                ⭐ {item.rating} | Đã bán {item.sold}
              </Text>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => {
                  addToCart(item, 1);
                  Alert.alert('Thành công', 'Đã thêm vào giỏ hàng!');
                }}
              >
                <Ionicons name="add" size={18} color="white" />
                <Text style={styles.addText}>Thêm vào giỏ</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {filtered.length === 0 && (
          <Text style={styles.empty}>Không tìm thấy sản phẩm ♡</Text>
        )}

        <View style={{ height: 25 }} />
      </ScrollView>

      {bottomMenu}
    </View>
  );
}

// GIAO DIỆN
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FCFF' },
  header: { marginTop: 55, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  smallText: { fontSize: 10, letterSpacing: 3, color: '#8EADBF' },
  logo: { fontSize: 23, fontWeight: 'bold', color: '#579BC2', letterSpacing: 1 },
  cartButton: { backgroundColor: '#E8F5FC', padding: 12, borderRadius: 15 },
  badge: { position: 'absolute', right: -6, top: -6, backgroundColor: '#E5533D', minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  menuBadge: { position: 'absolute', right: -10, top: -6, backgroundColor: '#E5533D', minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  searchBox: { marginHorizontal: 20, marginTop: 22, backgroundColor: '#EDF7FC', borderRadius: 15, height: 48, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, marginLeft: 10, color: '#45677D' },
  banner: { margin: 20, backgroundColor: '#DCEFFA', borderRadius: 22, padding: 20, flexDirection: 'row', alignItems: 'center', minHeight: 175 },
  bannerSmall: { color: '#6799B5', fontSize: 10, letterSpacing: 2 },
  bannerTitle: { fontSize: 25, fontWeight: 'bold', color: '#477E9F', marginTop: 7 },
  bannerDesc: { fontSize: 11, color: '#638AA1', marginTop: 5 },
  bannerSale: { marginTop: 10, color: '#4788AD', fontWeight: 'bold', fontSize: 12 },
  bannerEmoji: { fontSize: 65 },
  sectionHeader: { marginHorizontal: 20, marginBottom: 15, marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#45677D' },
  relatedTitle: { marginHorizontal: 20, marginBottom: 12 },
  more: { color: '#80ABC3', fontSize: 12 },
  category: { backgroundColor: '#EDF6FB', paddingHorizontal: 23, paddingVertical: 11, borderRadius: 20, marginLeft: 12, marginBottom: 15 },
  categoryActive: { backgroundColor: '#85BDE0' },
  categoryText: { color: '#7396AB', fontSize: 13 },
  categoryTextActive: { color: 'white', fontWeight: 'bold' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16 },
  productCard: { width: '48%', backgroundColor: 'white', borderRadius: 18, padding: 9, marginBottom: 15, elevation: 2 },
  productImageBox: { height: 145, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  productImage: { width: '100%', height: 145, resizeMode: 'cover', borderRadius: 14 },
  newTag: { position: 'absolute', top: 8, left: 8, backgroundColor: 'white', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
  newText: { color: '#6AA6C7', fontSize: 9, fontWeight: 'bold' },
  productName: { color: '#45677D', fontWeight: '600', fontSize: 13, marginTop: 10 },
  description: { fontSize: 11, color: '#8AA5B5', marginTop: 6, lineHeight: 16, minHeight: 32 },
  price: { color: '#5B9BC0', fontWeight: 'bold', fontSize: 14, marginTop: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  locationText: { fontSize: 10, color: '#80ABC3', marginLeft: 4, flexShrink: 1 },
  addButton: { backgroundColor: '#83BBDD', borderRadius: 10, padding: 9, marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  addText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#7898AA', marginTop: 30 },
  bottomMenu: { flexDirection: 'row', backgroundColor: 'white', paddingTop: 12, paddingBottom: 22, borderTopWidth: 1, borderTopColor: '#EDF4F8', justifyContent: 'space-around' },
  menuItem: { alignItems: 'center', gap: 4 },
  menuText: { fontSize: 9, color: '#9BB4C2' },
  menuActive: { color: '#65A9D0', fontWeight: 'bold' },
  detailHeader: { marginTop: 48, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white' },
  detailHeaderTitle: { fontSize: 17, fontWeight: 'bold', color: '#477D9B' },
  mainImageBox: { backgroundColor: 'white', position: 'relative' },
  mainImage: { width: '100%', height: 350 },
  imageCounter: { position: 'absolute', right: 15, bottom: 12, backgroundColor: '#DCEFFA', color: '#477D9B', padding: 7, borderRadius: 15, overflow: 'hidden' },
  imageList: { backgroundColor: 'white', padding: 12 },
  thumbBox: { marginRight: 10, borderWidth: 1, borderColor: '#ddd', padding: 2, borderRadius: 7 },
  thumbActive: { borderColor: '#65A9D0', borderWidth: 2 },
  thumb: { width: 75, height: 75, borderRadius: 5 },
  detailInfo: { backgroundColor: 'white', padding: 18, marginTop: 8 },
  detailName: { fontSize: 21, fontWeight: 'bold', color: '#45677D' },
  detailRating: { color: '#80ABC3', marginTop: 9, fontSize: 12 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  detailPrice: { fontSize: 25, color: '#579BC2', fontWeight: 'bold' },
  detailOldPrice: { fontSize: 14, color: '#999', textDecorationLine: 'line-through' },
  promotion: { alignSelf: 'flex-start', marginTop: 10, color: '#579BC2', backgroundColor: '#E8F5FC', padding: 8, borderRadius: 7, fontWeight: 'bold', overflow: 'hidden' },
  infoTitle: { fontSize: 16, fontWeight: 'bold', color: '#45677D', marginTop: 22, marginBottom: 9 },
  detailDescription: { color: '#7898AA', lineHeight: 23 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  quantityButton: { width: 36, height: 36, borderWidth: 1, borderColor: '#C9E1EF', alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  quantityText: { fontSize: 22, color: '#579BC2' },
  quantityNumber: { fontSize: 18, color: '#45677D' },
  buyButtonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 25,
  },
  buyButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 6,
  },
  buyCartButton: {
    backgroundColor: '#83BBDD',
  },
 buyNowButton: {
  backgroundColor: '#477D9B',
},
  buyText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  relatedSection: { marginTop: 10, backgroundColor: 'white', paddingTop: 18 },

  reviewSection: {
    backgroundColor: 'white',
    marginTop: 10,
    padding: 16,
  },
  reviewSectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#45677D',
    marginBottom: 15,
  },
  reviewSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F4FAFD',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  reviewAverage: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#90d6e0',
  },
  reviewStars: {
    color: '#90d6e0',
    fontSize: 17,
    letterSpacing: 1,
    marginTop: 4,
  },
  reviewCountText: {
    color: '#8AA5B5',
    fontSize: 11,
    marginTop: 3,
  },
  reviewSummaryHint: {
    color: '#7898AA',
    fontSize: 11,
    flexShrink: 1,
    marginLeft: 12,
    textAlign: 'right',
  },
  reviewFilterChip: {
    borderWidth: 1,
    borderColor: '#D5E7F1',
    backgroundColor: '#F7FBFD',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 12,
  },
  reviewFilterChipActive: {
    borderColor: '#70AED2',
    backgroundColor: '#E5F4FC',
  },
  reviewFilterText: {
    fontSize: 11,
    color: '#7898AA',
  },
  reviewFilterTextActive: {
    color: '#477D9B',
    fontWeight: 'bold',
  },
  noReviewBox: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  noReviewText: {
    color: '#8AA5B5',
    fontSize: 12,
    marginTop: 8,
  },
  reviewCard: {
    borderTopWidth: 1,
    borderTopColor: '#EDF3F7',
    paddingVertical: 14,
  },
  reviewUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#83BBDD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  reviewUserName: {
    color: '#1c4561',
    fontWeight: 'bold',
    fontSize: 12,
  },
  reviewDate: {
    color: '#A0B4C0',
    fontSize: 10,
    marginTop: 3,
  },
  reviewComment: {
    color: '#5F7D90',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  reviewImage: {
    width: 88,
    height: 88,
    borderRadius: 9,
    marginRight: 8,
    marginTop: 10,
  },

});