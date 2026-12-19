import { useEffect, useRef, useState } from 'react';
import { ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { pick, rnd, useHaptics, useSound } from '../lib/fx';
import type { PrankProps } from './types';

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテト0123456789ABCDEF<>#$%&';
const COL_W = 16;
const ROW_H = 18;

const SCRIPT = [
  '> Kết nối tới thiết bị... OK',
  '> Bỏ qua mã khóa màn hình... OK',
  '> Đang đọc danh bạ (1.024 liên hệ)...',
  '> Đang sao chép thư viện ảnh... 12%',
  '> Đang sao chép thư viện ảnh... 47%',
  '> Đang sao chép thư viện ảnh... 100%',
  '> Tìm thấy ảnh "selfie_luc_3h_sang.jpg"',
  '> Đang đọc tin nhắn với "Người yêu cũ"...',
  '> Truy cập ví điện tử... ĐANG GIẢI MÃ',
  '> Đang đăng ảnh lên mạng xã hội...',
  '> Gửi lịch sử tìm kiếm cho Mẹ...',
  '> XÂM NHẬP HOÀN TẤT ☠',
];

/** One column of falling "matrix" glyphs. */
function useRain(cols: number, rows: number) {
  const [grid, setGrid] = useState(() =>
    Array.from({ length: cols }, () => ({ head: Math.floor(rnd(-rows, 0)), speed: Math.random() < 0.5 ? 1 : 2, chars: '' })),
  );
  useEffect(() => {
    const t = setInterval(() => {
      setGrid((g) =>
        g.map((c) => {
          let head = c.head + c.speed;
          if (head - 14 > rows) head = Math.floor(rnd(-rows / 2, 0));
          const chars = Array.from({ length: 14 }, () => pick(GLYPHS.split(''))).join('\n');
          return { ...c, head, chars };
        }),
      );
    }, 80);
    return () => clearInterval(t);
  }, [rows]);
  return grid;
}

export default function HackerScreen({ onFinish }: PrankProps) {
  const { width, height } = useWindowDimensions();
  const cols = Math.ceil(width / COL_W);
  const rows = Math.ceil(height / ROW_H);
  const grid = useRain(cols, rows);
  const [lines, setLines] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const beep = useSound('beep', { volume: 0.4 });
  const haptics = useHaptics();

  // Type the script out character by character.
  useEffect(() => {
    let line = 0;
    let ch = 0;
    let done = false;
    const t = setInterval(() => {
      if (done) return;
      const cur = SCRIPT[line];
      ch += 2;
      setTyped(cur.slice(0, ch));
      if (ch % 6 === 0) beep.play();
      if (ch >= cur.length) {
        setLines((l) => [...l, cur]);
        setTyped('');
        haptics.light();
        line += 1;
        ch = 0;
        if (line >= SCRIPT.length) {
          done = true;
          haptics.error();
          setTimeout(onFinish, 2500);
        }
      }
    }, 45);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.fill}>
      {grid.map((c, i) => (
        <Text
          key={i}
          style={[styles.rain, { left: i * COL_W, top: (c.head - 14) * ROW_H }]}
          numberOfLines={14}
        >
          {c.chars}
        </Text>
      ))}
      <View style={styles.term}>
        <Text style={styles.header}>root@your-phone:~# ./hack.sh</Text>
        <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
          {lines.map((l, i) => (
            <Text key={i} style={[styles.line, i === SCRIPT.length - 1 && styles.danger]}>
              {l}
            </Text>
          ))}
          {typed ? <Text style={styles.line}>{typed}█</Text> : null}
        </ScrollView>
      </View>
    </View>
  );
}

const mono = { fontFamily: 'Courier', fontVariant: ['tabular-nums' as const] };

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  rain: { position: 'absolute', width: COL_W, color: '#16a34a', fontSize: 14, lineHeight: ROW_H, opacity: 0.55, ...mono },
  term: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 60,
    height: '48%',
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderColor: '#22c55e',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  header: { color: '#4ade80', fontWeight: 'bold', marginBottom: 6, ...mono },
  line: { color: '#86efac', fontSize: 14, lineHeight: 20, ...mono },
  danger: { color: '#f87171', fontWeight: 'bold', fontSize: 18 },
});
