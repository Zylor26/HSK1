import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSettings } from '../lib/settings';

const DELAYS = [0, 3, 5, 10];

export default function SettingsScreen() {
  const { settings, update } = useSettings();

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.section}>Hẹn giờ bắt đầu</Text>
      <View style={styles.segment}>
        {DELAYS.map((d) => (
          <Pressable
            key={d}
            onPress={() => update({ delay: d })}
            style={[styles.segBtn, settings.delay === d && styles.segActive]}
            accessibilityState={{ selected: settings.delay === d }}
          >
            <Text style={[styles.segText, settings.delay === d && styles.segTextActive]}>{d === 0 ? 'Ngay' : `${d}s`}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Hiệu ứng</Text>
      <Row label="Âm thanh" value={settings.sound} onChange={(v) => update({ sound: v })} />
      <Row label="Rung" value={settings.vibration} onChange={(v) => update({ vibration: v })} />
      <Row label='Hiện "Bị troll rồi!" ở cuối' value={settings.reveal} onChange={(v) => update({ reveal: v })} />

      <Text style={styles.note}>
        Mẹo: bật âm lượng to và tắt chế độ im lặng để trò troll “thật” hơn. Thoát trò troll bất cứ lúc nào bằng cách giữ góc
        trên bên trái màn hình 1,5 giây (hoặc nút Quay lại trên Android).
      </Text>
    </ScrollView>
  );
}

function Row({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#22c55e' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0f172a' },
  section: { color: '#94a3b8', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', marginTop: 18, marginBottom: 10 },
  segment: { flexDirection: 'row', backgroundColor: '#1e293b', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  segActive: { backgroundColor: '#3b82f6' },
  segText: { color: '#cbd5e1', fontWeight: '700' },
  segTextActive: { color: '#fff' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  rowLabel: { color: '#fff', fontSize: 16, flex: 1, marginRight: 12 },
  note: { color: '#64748b', fontSize: 13, lineHeight: 20, marginTop: 20 },
});
