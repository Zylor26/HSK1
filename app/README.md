# Troll Màn Hình 😜

App troll màn hình chạy trên **iOS và Android** từ một mã nguồn, viết bằng **Expo SDK 58** (React Native 0.88, React 19.3, TypeScript). Build và nộp lên **App Store** và **Google Play** bằng **EAS** trên đám mây, nên không cần máy Mac hay Android Studio.

## Tính năng

| Trò | Mô tả |
|---|---|
| 💥 Màn hình vỡ | Giả màn hình khóa (giờ/ngày thật). Chạm vào đâu thì vết nứt hiện ra ở đó, kèm tiếng kính vỡ và rung mạnh. Vết nứt được vẽ ngẫu nhiên nên lần nào cũng khác. |
| 💻 Bị hack | Mưa mã xanh kiểu "matrix" và terminal tự gõ "đang đánh cắp dữ liệu". |
| ☣️ Cảnh báo virus | Nền đỏ nhấp nháy, còi báo động, quét virus giả, đếm ngược "tự hủy". |
| 🐜 Kiến bò | Kiến bò khắp màn hình. Đập một con thì hai con khác xuất hiện. |
| 📺 Màn hình hỏng | Sọc màu, điểm chết, nhiễu sóng. Càng chạm càng hỏng nặng. |
| 🔥 Quá nhiệt | Nhiệt độ tăng vọt, pin tụt, còi báo động. |

- **Hẹn giờ** 0, 3, 5 hoặc 10 giây để kịp đưa máy cho bạn.
- **Toàn màn hình:** ẩn thanh trạng thái, ẩn thanh điều hướng Android, giữ màn hình luôn sáng.
- **Thoát bí mật:** giữ góc trên bên trái màn hình 1,5 giây (hoặc bấm nút Back trên Android).
- Màn hình **"BỊ TROLL RỒI!"** để tiết lộ cú lừa (tắt được trong Cài đặt).
- Âm thanh vẫn phát khi iPhone gạt chế độ im lặng. Âm thanh và rung đều tắt được.
- **Quảng cáo AdMob:** banner ở trang chủ và quảng cáo toàn màn hình sau khi thoát trò, không bao giờ chen vào lúc đang troll. Mất mạng vẫn chơi được bình thường.
- Mọi âm thanh và icon đều do script trong repo tự tạo ra, **không vướng bản quyền**.

## Cấu trúc

```
app/
├── app.json              # Cấu hình app: tên, bundle ID, icon, quyền, privacy manifest iOS
├── eas.json              # Cấu hình build và submit EAS
├── ads.config.json       # Mọi ID AdMob (đang là ID thử của Google)
├── plugins/              # Đưa ID AdMob vào bản build iOS và Android
├── src/app/              # Các màn hình (Expo Router)
│   ├── index.tsx         #   Trang chủ: lưới chọn trò
│   ├── settings.tsx      #   Cài đặt
│   ├── about.tsx         #   Giới thiệu và quyền riêng tư
│   └── prank/[id].tsx    #   Chạy trò: đếm ngược → trò → "Bị troll rồi!"
├── src/pranks/           # 6 trò troll
├── src/components/       # Reveal, SecretExit, KeepAwake, AdBanner
├── src/lib/              # Cài đặt (lưu cục bộ), âm thanh, rung, danh sách trò, quảng cáo (ads/)
├── assets/               # Icon, splash, âm thanh, ảnh cho store
├── scripts/              # gen-sounds.js, gen-icons.js
└── store/                # Nội dung đăng store, chính sách quyền riêng tư
```

## Chạy thử trên điện thoại

```bash
cd app
npm install
npx expo start
```

App dùng module native (`expo-audio`, `expo-haptics`, `react-native-svg`...). Nếu Expo Go trên store không cùng SDK 58, hãy build một bản dev và cài lên máy:

```bash
npx eas-cli@latest build --profile development --platform android   # hoặc ios
```

Muốn gửi file APK cho bạn bè cài thử thì dùng `--profile preview`.

## 💰 Quảng cáo AdMob

- **Trong Expo Go quảng cáo tự tắt**, vì Expo Go không có sẵn thư viện AdMob. App vẫn chạy bình thường. Muốn thấy quảng cáo thử thì cài bản build (`--profile development` hoặc `preview`).
- **Tần suất** chỉnh trong `src/lib/ads/frequency.ts`: quảng cáo toàn màn hình hiện sau ít nhất 2 lần chơi trò và cách lần trước ít nhất 3 phút.
- `ads.config.json` đang chứa **ID thử của Google**: có quảng cáo mẫu nhưng không ra tiền. Bản chạy bằng `expo start` luôn dùng quảng cáo thử, kể cả khi đã điền ID thật.

### Việc cần làm trên AdMob

1. Tạo tài khoản ở https://admob.google.com, điền thông tin thanh toán và chờ Google xác minh.
2. **Apps → Add app**, thêm 2 app: một cho Android, một cho iOS. Chưa lên store thì chọn "No" ở câu hỏi app đã có trên store chưa.
3. Trong mỗi app, tạo 2 đơn vị quảng cáo (**Ad units**): một **Banner** và một **Interstitial**.
4. Chép ID vào `ads.config.json`. `appId` có dấu `~`; `banner` và `interstitial` có dấu `/`. Build lại app sau khi đổi, vì `appId` nằm trong phần native.
5. **Privacy & messaging**: tạo thông báo GDPR (châu Âu, Anh) và thông báo cho các bang của Mỹ, chọn cả 2 app rồi bấm Publish. App tự hiện các thông báo này cho người dùng ở những nơi bắt buộc.
6. Sau khi app lên store: vào AdMob **liên kết app với trang store**. Google duyệt app, thường 2–3 ngày; trong lúc đó quảng cáo có thể bị giới hạn.
7. **app-ads.txt**: AdMob → Apps → app-ads.txt, chép dòng Google đưa vào file `app-ads.txt` ở **thư mục gốc** của tên miền khai trên store.

⚠️ Đừng tự bấm vào quảng cáo thật của mình. Google có thể khóa tài khoản AdMob vì việc đó.

### Vì sao `NSPrivacyTracking` là `false`

Apple coi manifest là không hợp lệ khi `NSPrivacyTracking` là `true` mà danh sách tên miền theo dõi để trống ([TN3181](https://developer.apple.com/documentation/technotes/tn3181-debugging-invalid-privacy-manifest)). App không tự gọi tên miền theo dõi nào, còn SDK của Google có manifest riêng, nên app chỉ khai các loại dữ liệu mà quảng cáo thu thập. Việc xin phép theo dõi vẫn được thực hiện, và mục *App Privacy* vẫn phải khai "Used to Track You".

## 🚀 Đưa lên store (từng bước)

### 0. Chuẩn bị (làm một lần)

| Cần có | Chi phí | Ghi chú |
|---|---|---|
| Tài khoản Expo | Miễn phí | https://expo.dev/signup |
| Apple Developer Program | 99 USD/năm | https://developer.apple.com/programs/ (cá nhân hoặc tổ chức; tổ chức cần số D-U-N-S) |
| Google Play Console | 25 USD (trả một lần) | https://play.google.com/console. Tài khoản cá nhân mới phải **cho 12 người test kín liên tục 14 ngày** thì mới được phát hành Production. |

**Đổi bundle ID** trong `app.json` thành ID riêng của bạn. Đây là ID vĩnh viễn, không đổi được sau khi đã đăng:

```json
"ios":     { "bundleIdentifier": "com.tencongty.trollmanhinh" },
"android": { "package":          "com.tencongty.trollmanhinh" }
```

Đưa file `store/privacy-policy.html` lên một địa chỉ công khai (GitHub Pages, Netlify, web riêng...). Nhớ thay `THAY_BANG_EMAIL_HO_TRO` bằng email hỗ trợ của bạn trước khi đăng.

```bash
cd app
npm install
npx eas-cli@latest login
npx eas-cli@latest init        # tạo project trên expo.dev và ghi projectId vào app.json
```

### 1. Android → Google Play

```bash
npm run build:android          # tạo file .aab; EAS tự tạo và giữ keystore ký app
```

1. Trên Play Console: **Tạo ứng dụng** → điền tên, ngôn ngữ Tiếng Việt, chọn *Ứng dụng*, *Miễn phí*.
2. Điền mục **Nội dung ứng dụng** (quyền riêng tư, quảng cáo, phân loại, an toàn dữ liệu...) theo `store/listing-vi.md`.
3. **Lần đầu phải tải file .aab lên bằng tay:** vào *Kiểm thử → Kiểm thử nội bộ → Tạo bản phát hành*, rồi tải file .aab lấy từ trang build trên expo.dev.
4. Các lần sau có thể nộp tự động. Tạo Service Account theo hướng dẫn https://docs.expo.dev/submit/android/, lưu file JSON thành `app/google-play-service-account.json` (file này đã nằm trong `.gitignore`), rồi chạy:
   ```bash
   npm run submit:android      # đẩy lên track "internal" dưới dạng bản nháp
   ```
5. Đi tiếp *Kiểm thử kín (12 người × 14 ngày)* → *Production* → *Gửi để xét duyệt*.

### 2. iOS → App Store

```bash
npm run build:ios              # EAS hỏi đăng nhập Apple ID rồi tự tạo certificate và provisioning profile
npm run submit:ios             # tải lên App Store Connect / TestFlight
```

- Lần đầu chạy `submit:ios`, EAS sẽ tự tạo app trên App Store Connect nếu chưa có. Sau đó ghi `ascAppId` (Apple ID dạng số của app) vào `eas.json` để các lần sau không bị hỏi lại.
- Trên App Store Connect: điền mô tả, từ khóa, ảnh chụp, *App Privacy*, *Age Rating* và **App Review Notes**, đều lấy từ `store/listing-vi.md`. Sau đó chọn bản build và bấm **Submit for Review**.

### 3. Ảnh chụp màn hình

Chạy bản preview trên máy thật hoặc trình giả lập rồi chụp: trang chủ, màn hình vỡ, virus, bị hack, màn hình "Bị troll rồi!". Kích thước store yêu cầu có ghi trong `store/listing-vi.md`.

### 4. Phát hành bản mới

- Tăng `version` trong `app.json` (ví dụ `1.0.1`). `buildNumber` và `versionCode` được EAS tự tăng nhờ `autoIncrement`.
- Chạy lại lệnh build và submit.

## ⚠️ Lưu ý khi xét duyệt

- **Apple 4.3 (Spam) và 4.2 (chức năng tối thiểu):** Apple hay từ chối app "fake crack screen" chỉ có một tính năng. App này có 6 trò, có cài đặt, hẹn giờ và màn hình tiết lộ để giảm rủi ro đó. Nên giữ phần *App Review Notes* như mẫu và có thể thêm trò mới ở các bản sau.
- **Không giả giao diện hệ thống có thương hiệu.** Màn hình khóa trong app là kiểu chung chung, không có logo Apple hay Google. Đừng thêm logo, chữ "iOS", "Android" hay tên hãng vào các trò, vì dễ bị coi là gây hiểu lầm.
- **Google Play, chính sách hành vi gây hiểu lầm:** mô tả phải ghi rõ "chỉ là hiệu ứng giả lập". Câu này đã có sẵn trong mẫu mô tả.

## Lệnh hữu ích

```bash
npm run typecheck      # kiểm tra TypeScript
npm run lint           # ESLint (có rule của React Compiler)
npm run gen:sounds     # tạo lại âm thanh trong assets/sounds
npm run gen:icons      # tạo lại icon và ảnh store (cần Playwright)
npx expo-doctor        # kiểm tra cấu hình và phiên bản thư viện
```

CI chạy typecheck và lint mỗi lần push. Workflow **"Troll app – EAS build"** trong tab Actions cho phép bấm build hoặc submit ngay trên GitHub, sau khi thêm secret `EXPO_TOKEN` (tạo ở expo.dev → Account settings → Access tokens).
