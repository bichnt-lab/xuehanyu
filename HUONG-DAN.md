# 看图说话 – Hướng dẫn cài lên iPhone

App học nói tiếng Trung bằng cách nhìn tranh. Chạy được khi không có mạng, có icon riêng trên màn hình chính.

## 1. Đưa app lên mạng bằng GitHub Pages (làm một lần, khoảng 10 phút)

Cần: một tài khoản GitHub miễn phí (nên dùng tài khoản cá nhân) và một máy tính có Chrome, Edge hoặc Safari.

**Bước 1 – Tạo repo**
1. Đăng nhập https://github.com, bấm **+** ở góc trên bên phải → **New repository**.
2. **Repository name**: `kantu-shuohua`. Tên này sẽ nằm trong link app.
3. Chọn **Public**. Gói miễn phí chỉ bật Pages cho repo công khai.
4. Không tick các ô thêm README, .gitignore hay license → bấm **Create repository**.

**Bước 2 – Upload file**
1. Giải nén file zip, mở thư mục `kantu-shuohua`.
2. Trên trang repo vừa tạo, bấm link **uploading an existing file**. Nếu không thấy link đó: **Add file → Upload files**.
3. Chọn **tất cả nội dung bên trong** thư mục `kantu-shuohua` (gồm `index.html`, `app.js`, `app.css`, `sw.js`, `manifest.webmanifest` và 3 thư mục `episodes`, `icons`, `fonts`) rồi kéo thả vào trang.
   Không kéo cả thư mục `kantu-shuohua`. File `index.html` phải nằm ngay ngoài cùng của repo.
4. Đợi tải xong, bấm **Commit changes**.
5. Kiểm tra: ở trang chính của repo phải thấy `index.html` và 3 thư mục `episodes`, `icons`, `fonts`.

**Bước 3 – Bật GitHub Pages**
1. Trong repo, vào **Settings** → menu trái chọn **Pages**.
2. Mục **Build and deployment** → **Source**: chọn **Deploy from a branch**.
3. **Branch**: chọn `main`, thư mục `/ (root)` → bấm **Save**.
4. Đợi 1–2 phút rồi tải lại trang Settings → Pages. Khi hiện dòng *"Your site is live at …"* là xong.
   Link có dạng `https://<tên-tài-khoản>.github.io/kantu-shuohua/`. Tab **Actions** của repo cũng hiện tiến trình đưa lên.
5. Mở link trên máy tính để kiểm tra app chạy được.

Mẹo: có thể đổi tên repo ở Settings → General. Link sẽ đổi theo, khi đó cần thêm lại app vào iPhone.

Cách khác: Netlify Drop (https://app.netlify.com/drop) hoặc Cloudflare Pages. App phải chạy qua **https** thì mới cài và dùng offline được.

## 2. Cài lên iPhone

1. Mở link bằng **Safari** (Chrome trên iPhone cũng có mục này, nhưng Safari ổn định nhất).
2. Bấm nút **Chia sẻ** (hình vuông có mũi tên lên) → **Thêm vào MH chính** → **Thêm**.
3. Mở app từ icon 看图说话 **một lần khi đang có mạng**. Sau đó app dùng được cả khi không có mạng.

## 3. Giọng đọc tiếng Trung

Nút loa dùng giọng đọc có sẵn của iPhone. Nếu không nghe thấy gì hoặc giọng bị lơ lớ:
**Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung (Trung Quốc đại lục)**, rồi tải một giọng (ví dụ Tingting hoặc Lilian).
Tốc độ đọc chỉnh trong nút **Aa** của app.

## 4. Các tính năng

- **Các tập**: EP01 *我的早上* (Buổi sáng của tôi), EP02 *做早餐* (Làm bữa sáng), EP03 *欢迎来我家* (Mời vào nhà tôi).
- **Số trên tranh**: đánh theo thứ tự đồ vật xuất hiện trong lời kể theo tranh (câu đầu nhắc tới gì thì số ① là cái đó).
- **Bài học**: chọn tập → vuốt trái/phải để chuyển cảnh. Mỗi cảnh có tranh đánh số và các mục *Lời kể, Nghe chép, Ghi âm, Ngữ pháp, Từ mới*. Chạm tiêu đề mục để thu gọn/mở; nút **Mở hết / Thu gọn hết** ở dưới tranh. App nhớ mục nào đang mở.
- **Lời kể**: 2 tab *Lời kể theo tranh* (tự viết) và *Lời thoại gốc* (chép từ video, mỗi câu có nút ▸ mở đúng đoạn trong video). Hàng nút 汉字 / Pinyin / Tiếng Việt ẩn/hiện từng lớp cho cả đoạn, ẩn được tối đa 2/3.
- **Nghe chép trong cảnh**: chép lại tab lời kể đang chọn. Lời kể theo tranh dùng giọng máy; lời thoại gốc dùng giọng trong video.
- **Ngữ pháp**: 3–4 điểm ngữ pháp lấy từ lời kể của cảnh. Mỗi điểm có công thức, giải thích, câu trong lời kể (tô đỏ chỗ cần chú ý) và ví dụ có chữ Hán, pinyin, tiếng Việt, nút nghe.
- **Tab Nghe chép** (giống dailydictation): toàn bộ phụ đề của video từng tập (EP01: 155 câu, EP02: 160 câu, EP03: 217 câu), chia theo Mở đầu, từng cảnh, Kết, hoặc làm cả tập.
  - Bấm **Nghe** (hoặc phím Ctrl) để phát đúng câu đó trong video. Chỉnh tốc độ bằng thanh kéo (0.3×–1.5×, nút −/+) hoặc các nút nhanh 0.5×…1.25×, chọn phát 1–3 lần.
  - Gõ chữ Hán hoặc pinyin (không cần dấu, gõ số thanh cũng được) → **Kiểm tra** (Enter). Chữ đúng hiện xanh, chỗ sai/thiếu hiện vạch, chữ gõ thừa bị gạch.
  - **Gợi ý** mở thêm 1 chữ, **Đáp án** hiện cả câu kèm pinyin và nghĩa, **Bỏ qua** sang câu sau. Hết phần có bảng kết quả, nút làm lại các câu chưa đúng và toàn bộ lời thoại.
  - Video được che sẵn để không lộ phụ đề (bấm *Hiện video* nếu muốn xem). Lần đầu trên iPhone có thể cần chạm ▶ trên video một lần thì nút Nghe mới phát được tiếng. Cần có mạng để phát giọng video; không có mạng thì chọn *Giọng máy*.
- **Tab Kịch bản**: kịch bản quay video luyện nói cho từng cảnh, gồm *A · Kể theo tranh* (mỗi câu có gợi ý động tác: chỉ số nào trên tranh, làm động tác gì), *B · Từ mới* (đọc từ 2 lần rồi nói từng bước từ cụm từ đến câu dài) và *C · Kết*.
  - **Nhắc chữ khi quay**: màn hình đen chữ to, tự cuộn. Chỉnh tốc độ, cỡ chữ, bật/tắt pinyin và gợi ý động tác. Chạm vào chữ để dừng/chạy.
  - **Nghe mẫu phần A**: nghe giọng máy đọc lần lượt phần kể theo tranh.
- **Thẻ từ**: lật thẻ, chọn mặt trước là chữ Hán, pinyin hoặc tiếng Việt. Đánh dấu "Đã thuộc / Chưa thuộc", rồi chọn bộ "Chỉ từ chưa thuộc" để ôn lại.
- **Tiến độ**: xem số cảnh đã luyện, số từ đã thuộc, số câu đã chép đúng (video và lời kể từng cảnh) và số bản ghi âm.

Tiến độ và bản ghi âm **chỉ lưu trên iPhone đó**. Xoá dữ liệu Safari hoặc gỡ app sẽ mất tiến độ.

## 5. Thêm tập mới (EP02, EP03…)

1. Nhờ Claude: *"Làm dữ liệu EP02 cho app 看图说话 từ video <link>, cùng định dạng ep01.js"*.
   Mỗi cảnh có lời kể tự viết theo tranh, lời thoại gốc, ghi chú ngữ pháp và kịch bản quay video; cả tập có toàn bộ phụ đề kèm mốc thời gian để nghe chép. Câu ví dụ cho từ mới là một chuỗi 3–6 bước, câu sau mở rộng từ câu trước.
2. Đặt file `ep02.js` vào thư mục `episodes/`.
3. Mở `episodes/index.js`, thêm tên file: `var EPISODE_FILES = ['ep01.js', 'ep02.js'];`
4. Mở `sw.js`, đổi dòng `VERSION` thành giá trị mới (ví dụ thêm ngày), để iPhone biết là có bản mới.
5. Đưa bản mới lên GitHub: vào repo → **Add file → Upload files** → kéo thả các file đã đổi (`sw.js`, cả thư mục `episodes`) → **Commit changes**.
   File trùng tên sẽ được ghi đè. Đợi 1–2 phút để Pages cập nhật.
6. Trên iPhone, mở app khi có mạng. Nếu chưa thấy tập mới, đóng hẳn app rồi mở lại.

## Cập nhật bản mới lên GitHub

Khi có bản mới (như bản này): vào repo → **Add file → Upload files** → kéo thả `app.js`, `app.css`, `index.html`, `sw.js` và cả thư mục `episodes` → **Commit changes**. Đợi 1–2 phút, rồi mở app trên iPhone khi có mạng; nếu chưa thấy thay đổi, đóng hẳn app rồi mở lại.

## Cấu trúc thư mục

```
index.html            khung app
app.css / app.js      giao diện và chức năng
episodes/index.js     danh sách các tập
episodes/ep01.js      dữ liệu tập 1 (tranh, lời kể, ngữ pháp, từ mới, kịch bản, phụ đề nghe chép)
sw.js                 bộ nhớ offline
manifest.webmanifest  thông tin cài đặt (tên, icon)
icons/  fonts/        icon app và font
```

## Ghi chú bản quyền

- Tab *Lời thoại gốc* và phần *Nghe chép* dùng phụ đề chép từ video của kênh Zhangkai Chinese, chỉ dùng để học cá nhân. Nếu đưa app lên host công khai, nội dung này cũng công khai theo.
