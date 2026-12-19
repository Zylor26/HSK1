export type PrankId = 'crack' | 'hacker' | 'virus' | 'ants' | 'glitch' | 'overheat';

export type PrankInfo = {
  id: PrankId;
  title: string;
  emoji: string;
  description: string;
  color: string;
};

export const PRANKS: PrankInfo[] = [
  {
    id: 'crack',
    title: 'Màn hình vỡ',
    emoji: '💥',
    description: 'Chạm vào đâu, màn hình nứt toác ở đó – kèm tiếng kính vỡ và rung.',
    color: '#3B82F6',
  },
  {
    id: 'hacker',
    title: 'Bị hack',
    emoji: '💻',
    description: 'Mưa mã xanh và terminal "đang xâm nhập" điện thoại.',
    color: '#22C55E',
  },
  {
    id: 'virus',
    title: 'Cảnh báo virus',
    emoji: '☣️',
    description: 'Màn hình đỏ nhấp nháy, còi báo động, đếm ngược "tự hủy".',
    color: '#EF4444',
  },
  {
    id: 'ants',
    title: 'Kiến bò màn hình',
    emoji: '🐜',
    description: 'Đàn kiến bò khắp màn hình. Đập một con – hai con khác xuất hiện!',
    color: '#A16207',
  },
  {
    id: 'glitch',
    title: 'Màn hình hỏng',
    emoji: '📺',
    description: 'Sọc màu, điểm chết, nhiễu sóng – càng chạm càng hỏng nặng.',
    color: '#8B5CF6',
  },
  {
    id: 'overheat',
    title: 'Quá nhiệt',
    emoji: '🔥',
    description: 'Nhiệt độ tăng vọt, pin tụt nhanh, cảnh báo sắp tắt máy.',
    color: '#F97316',
  },
];

export const getPrank = (id: string | undefined) => PRANKS.find((p) => p.id === id);
