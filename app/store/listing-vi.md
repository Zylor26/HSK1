# Nội dung đăng store – Troll Màn Hình

Copy–paste trực tiếp vào App Store Connect và Google Play Console.

## Thông tin chung

| Trường | Giá trị |
|---|---|
| Tên app (≤30 ký tự) | `Troll Màn Hình - Prank Bạn Bè` |
| Phụ đề iOS (≤30 ký tự) | `Vỡ màn hình, virus, bị hack` |
| Mô tả ngắn Google Play (≤80 ký tự) | `Troll bạn bè: màn hình vỡ, virus giả, bị hack, kiến bò – cười xỉu!` |
| Danh mục | Giải trí (Entertainment) |
| Danh mục phụ (iOS) | Trò chơi đố vui / Lifestyle (tùy chọn) |
| Giá | Miễn phí |
| Từ khóa iOS (≤100 ký tự) | `troll,prank,vỡ màn hình,crack screen,virus,hack,trêu bạn,đùa,kiến,giả lập,funny` |
| URL chính sách quyền riêng tư | URL nơi bạn host file `store/privacy-policy.html` |
| URL hỗ trợ | Trang web/fanpage/email của bạn |

## Mô tả đầy đủ

```
😜 TROLL MÀN HÌNH – Ứng dụng trêu bạn bè số 1!

Đưa điện thoại cho bạn bè và xem họ hoảng hốt khi màn hình "vỡ toang", "nhiễm virus" hay "bị hacker xâm nhập"! Tất cả chỉ là hiệu ứng giả lập – điện thoại hoàn toàn an toàn.

🔥 6 TRÒ TROLL CỰC THẬT
💥 Màn hình vỡ – chạm đâu nứt đó, kèm tiếng kính vỡ và rung mạnh
💻 Bị hack – mưa mã xanh, terminal "đang đánh cắp dữ liệu"
☣️ Cảnh báo virus – màn hình đỏ nhấp nháy, còi báo động, đếm ngược tự hủy
🐜 Kiến bò màn hình – đập một con, hai con khác xuất hiện
📺 Màn hình hỏng – sọc màu, điểm chết, nhiễu sóng
🔥 Quá nhiệt – nhiệt độ tăng vọt, pin tụt nhanh

⭐ TÍNH NĂNG
• Hẹn giờ 0–10 giây để kịp đưa máy cho "nạn nhân"
• Ẩn thanh trạng thái, toàn màn hình như thật
• Âm thanh và rung chân thực (bật/tắt tùy ý)
• Lối thoát bí mật: giữ góc trên bên trái 1,5 giây
• Màn hình "BỊ TROLL RỒI!" để tiết lộ cú lừa
• Miễn phí, chơi được cả khi không có mạng (có quảng cáo, không chen vào lúc đang troll)

⚠️ Ứng dụng chỉ nhằm mục đích giải trí. Mọi hiệu ứng đều là giả lập và không ảnh hưởng đến thiết bị. Vui lòng troll có văn hóa – không dùng với người lớn tuổi, người có vấn đề tim mạch hoặc người đang lái xe.
```

## Ghi chú cho người duyệt (App Review Notes – iOS)

```
This is an entertainment prank app. All effects (cracked screen, fake virus alert, fake hacking terminal, overheating, ants, glitch) are purely simulated visuals and sounds drawn by the app itself. The app does not modify or damage any device data or hardware and needs no login. It shows Google AdMob ads (a banner on the home screen and an occasional interstitial after a prank ends, never during one). On first launch it asks for App Tracking Transparency permission; every feature works if the user declines.

How to test: open the app, tap any prank card. After the countdown the prank runs full-screen. To exit, long-press the top-left corner of the screen for 1.5 seconds. Timed pranks end with a clear "BỊ TROLL RỒI!" ("You got pranked!") reveal screen.
```

## Phân loại độ tuổi

**iOS (Age Rating questionnaire):** tất cả trả lời *None*, riêng *Horror/Fear Themes* chọn **Infrequent/Mild** (cảnh báo virus/quá nhiệt mang tính hù dọa nhẹ) → kết quả **9+**. Nếu bảng hỏi có mục *Advertising* thì chọn **Yes**.

**Google Play (IARC):** Danh mục *Entertainment*. Không bạo lực, không nội dung tình dục, không ngôn từ thô tục, không cờ bạc, không tương tác người dùng, không chia sẻ vị trí, không mua hàng trong app, **có quảng cáo** → thường ra **PEGI 3 / Everyone** (có thể 7 do "fear").

## Google Play – Data safety

Theo [hướng dẫn khai báo của Google cho AdMob](https://developers.google.com/admob/android/privacy/play-data-disclosure).

- Ứng dụng có thu thập hoặc chia sẻ dữ liệu người dùng không? → **Có** (do SDK quảng cáo của Google)
- Dữ liệu có được mã hóa khi truyền không? → **Có**
- Người dùng có thể yêu cầu xóa dữ liệu không? → **Không** (app không có tài khoản và không giữ dữ liệu; người dùng tự xóa mã quảng cáo trong Cài đặt Android)

Với mỗi loại dưới đây chọn **Collected** và **Shared**, mục đích **Advertising or marketing**, **Analytics** và **Fraud prevention, security, and compliance**:

| Nhóm | Loại dữ liệu |
|---|---|
| Location | Approximate location (suy ra từ địa chỉ IP) |
| App activity | App interactions |
| App info and performance | Crash logs, Diagnostics |
| Device or other IDs | Device or other IDs |

Mục **Mã nhận dạng cho quảng cáo (Advertising ID)**: chọn **Có**, mục đích quảng cáo và phân tích.

## Google Play – Nội dung ứng dụng khác

- Quảng cáo: **Có chứa quảng cáo**
- Đối tượng mục tiêu: **13+** (chọn 13–15, 16–17, 18+). Không chọn nhóm dưới 13 để tránh chính sách Families.
- Ứng dụng tin tức: Không · Ứng dụng COVID: Không · Ứng dụng chính phủ: Không
- Quyền truy cập ứng dụng: **Tất cả chức năng dùng được mà không cần quyền truy cập đặc biệt**

## App Store – App Privacy

- Data Collection → **Yes, we collect data from this app** (do SDK quảng cáo của Google). Khai giống phần `privacyManifests` trong `app.json`, mục đích **Third-Party Advertising** và **Analytics**:

| Loại dữ liệu | Linked to user | Used for tracking |
|---|---|---|
| Identifiers → Device ID | Có | Có |
| Usage Data → Advertising Data | Có | Có |
| Usage Data → Product Interaction | Có | Có |
| Location → Coarse Location | Có | Có |
| Diagnostics → Performance Data | Có | Không |
| Diagnostics → Crash Data | Không | Không |

## Hình ảnh cần chuẩn bị

| Store | Hình | Kích thước | Có sẵn? |
|---|---|---|---|
| Google Play | Icon | 512×512 PNG | ✅ `assets/store/play-icon-512.png` |
| Google Play | Feature graphic | 1024×500 JPG | ✅ `assets/store/play-feature-graphic.jpg` |
| Google Play | Ảnh chụp điện thoại | ≥2 ảnh, 1080×1920 | Chụp từ máy thật (xem README) |
| App Store | Ảnh chụp iPhone 6.9" | 1320×2868 (hoặc 1290×2796) | Chụp từ máy thật / Simulator |
| App Store | Ảnh chụp iPad 13" | 2064×2752 | Cần nếu giữ `supportsTablet: true` |
