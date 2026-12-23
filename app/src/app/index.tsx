import { Link, router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdBanner } from '../components/AdBanner';
import { onHomeFocus, useAds } from '../lib/ads';
import { PRANKS } from '../lib/pranks';
import { useSettings } from '../lib/settings';

export default function Home() {
  const { settings } = useSettings();
  const { consentPending } = useAds();
  useFocusEffect(onHomeFocus);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Troll Màn Hình 😜</Text>
          <Text style={styles.subtitle}>Chọn trò, đưa máy cho bạn và xem phản ứng!</Text>
        </View>
        <Link href="/settings" asChild>
          <Pressable style={styles.iconBtn} accessibilityLabel="Cài đặt">
            <Text style={styles.iconText}>⚙️</Text>
          </Pressable>
        </Link>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {PRANKS.map((p) => (
          <Pressable
            key={p.id}
            disabled={consentPending}
            style={({ pressed }) => [styles.card, { borderColor: p.color }, pressed && { transform: [{ scale: 0.97 }] }]}
            onPress={() => router.push({ pathname: '/prank/[id]', params: { id: p.id } })}
          >
            <View style={[styles.emojiWrap, { backgroundColor: p.color + '33' }]}>
              <Text style={styles.emoji}>{p.emoji}</Text>
            </View>
            <Text style={styles.cardTitle}>{p.title}</Text>
            <Text style={styles.cardDesc} numberOfLines={3}>
              {p.description}
            </Text>
          </Pressable>
        ))}

        <View style={styles.tip}>
          <Text style={styles.tipTitle}>🤫 Cách thoát bí mật</Text>
          <Text style={styles.tipText}>
            Khi đang troll, giữ ngón tay ở <Text style={styles.bold}>góc trên bên trái</Text> màn hình khoảng 1,5 giây để
            thoát.{'\n'}
            Trò sẽ bắt đầu sau <Text style={styles.bold}>{settings.delay} giây</Text> – đủ để bạn đưa máy cho “nạn nhân”.
          </Text>
        </View>

        <Link href="/about" style={styles.about}>
          Giới thiệu & Quyền riêng tư
        </Link>
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { color: '#fff', fontSize: 30, fontWeight: '900' },
  subtitle: { color: '#94a3b8', fontSize: 15, marginTop: 4 },
  iconBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', padding: 16, paddingBottom: 40 },
  card: {
    width: '48%',
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
  },
  emojiWrap: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emoji: { fontSize: 32 },
  cardTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  cardDesc: { color: '#94a3b8', fontSize: 13, marginTop: 6, lineHeight: 18 },
  tip: { width: '100%', backgroundColor: '#1e293b', borderRadius: 16, padding: 16, marginTop: 6 },
  tipTitle: { color: '#facc15', fontWeight: '800', fontSize: 16, marginBottom: 6 },
  tipText: { color: '#cbd5e1', fontSize: 14, lineHeight: 21 },
  bold: { fontWeight: '800', color: '#fff' },
  about: { color: '#64748b', textAlign: 'center', width: '100%', marginTop: 24, textDecorationLine: 'underline' },
});
