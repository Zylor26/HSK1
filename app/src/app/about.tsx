import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { showPrivacyOptions, useAds } from '../lib/ads';

export default function About() {
  const { privacyOptionsRequired } = useAds();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <ScrollView style={styles.wrap} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
      <Text style={styles.h}>Troll Màn Hình</Text>
      <Text style={styles.p}>Phiên bản {version}</Text>

      <Text style={styles.h2}>Ứng dụng này là gì?</Text>
      <Text style={styles.p}>
        Đây là ứng dụng giải trí dùng để trêu đùa bạn bè. Mọi hiệu ứng (màn hình vỡ, virus, bị hack, quá nhiệt, kiến bò,
        màn hình hỏng) chỉ là hình ảnh và âm thanh giả lập. Ứng dụng KHÔNG làm hỏng, không thay đổi, không truy cập dữ liệu
        hay phần cứng của điện thoại.
      </Text>

      <Text style={styles.h2}>Quyền riêng tư</Text>
      <Text style={styles.p}>
        Ứng dụng miễn phí nhờ quảng cáo của Google AdMob. Để hiển thị và đo lường quảng cáo, Google có thể thu thập mã quảng
        cáo của thiết bị, địa chỉ IP (suy ra vị trí gần đúng), tương tác với quảng cáo và dữ liệu chẩn đoán. Trên iPhone, ứng
        dụng sẽ hỏi trước khi dùng mã quảng cáo; bạn từ chối thì vẫn dùng được mọi trò.
      </Text>
      <Text style={styles.p}>
        Ngoài quảng cáo, ứng dụng không cần tài khoản và không truy cập danh bạ, ảnh, micro, camera hay vị trí chính xác. Các
        cài đặt (âm thanh, rung, hẹn giờ) chỉ được lưu trên thiết bị của bạn.
      </Text>
      {privacyOptionsRequired && (
        <Pressable onPress={showPrivacyOptions} accessibilityRole="button">
          <Text style={styles.link}>Thay đổi lựa chọn về quảng cáo</Text>
        </Pressable>
      )}

      <Text style={styles.h2}>Chơi có văn hóa</Text>
      <Text style={styles.p}>
        Hãy troll vui vẻ: không dùng với người lớn tuổi, người có bệnh tim, trẻ nhỏ dễ hoảng sợ, hoặc khi người khác đang lái
        xe. Luôn tiết lộ đây chỉ là trò đùa.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0f172a' },
  h: { color: '#fff', fontSize: 26, fontWeight: '900' },
  h2: { color: '#facc15', fontSize: 17, fontWeight: '800', marginTop: 22, marginBottom: 6 },
  p: { color: '#cbd5e1', fontSize: 15, lineHeight: 23 },
  link: { color: '#60a5fa', fontSize: 15, marginTop: 12, textDecorationLine: 'underline' },
});
