# Đọc Song Ngữ

Web app trên điện thoại: mở trang web tiếng Anh hoặc tiếng Trung, hiện song ngữ với tiếng Việt, tra nhanh từ, thành ngữ, cấu trúc ngữ pháp và ví dụ.

## Đưa lên GitHub Pages (làm được trên điện thoại)
1. Giải nén file zip.
2. Vào github.com bằng trình duyệt, tạo repository **Public**, ví dụ `Web-song-ngu`.
3. Chọn **Add file → Upload files**, chọn tất cả file đã giải nén, rồi **Commit changes**.
4. Vào **Settings → Pages**, mục Source chọn **Deploy from a branch**, branch `main`, thư mục `/ (root)`, bấm **Save**.
5. Đợi vài phút rồi mở `https://wavegiang-pj.github.io/Web-song-ngu/`.

## Cài lên màn hình chính
- Android (Chrome): menu ⋮ → **Thêm vào màn hình chính / Cài đặt ứng dụng**. Sau đó có thể bấm **Chia sẻ** một trang và chọn Song Ngữ.
- iPhone (Safari): nút Chia sẻ → **Thêm vào MH chính**.

## Dùng ngay trong Safari (giữ nguyên trang, bấm link được)
1. Cài app **Userscripts** (miễn phí) từ App Store.
2. iPhone **Cài đặt → Safari → Tiện ích mở rộng → Userscripts**: bật và cho phép trên mọi trang web.
3. Trong Safari mở https://wavegiang-pj.github.io/Web-song-ngu/songngu.user.js
4. Mở menu tiện ích trên thanh địa chỉ → **Userscripts** → chấp nhận cài đặt.
5. Vào trang bất kỳ, chạm nút tròn **文A** để mở/đóng menu; giữ và kéo để di chuyển.
6. **Bật song ngữ**: trang Anh, Trung dịch sang Việt; trang Việt dịch sang Anh hoặc Trung (chọn trong menu).
7. Bôi đen chữ → **🔊 Đọc** hoặc **Tra**.

Chỉ khi bấm nút, chữ trên trang mới được gửi đi dịch. Đừng bật trên trang ngân hàng, email hay trang riêng tư.

## Podcast
Tab **Podcast**: tìm podcast (dữ liệu từ Apple), chọn tập, bấm ▶ để nghe; trình phát nằm trên cùng và vẫn chạy khi bạn chuyển tab; app nhớ vị trí nghe. Bản chữ không có trong dữ liệu của Apple, nên: bấm **Chữ từ …** nếu phần mô tả tập có liên kết, hoặc **Tìm bản chữ**, rồi dán địa chỉ trang chữ vào tab Đọc để đọc song ngữ. Podcast không có bản chữ thì app không tự tạo được.

### Nhận dạng từ file âm thanh
Tab Podcast → **📝 Nhận dạng** ở một tập, hoặc **Chọn file âm thanh** để dùng file trên máy. Cần khóa Gemini API (Cài đặt). App gửi âm thanh cho Gemini, nhận bản chữ rồi dịch song ngữ như trang web. File lớn hơn 10 MB được chia phần và chỉ hỗ trợ MP3; tối đa 90 MB. Nhiều máy chủ podcast không cho tải trực tiếp, khi đó hãy lưu file về máy rồi chọn lại.

Bật **Tự nhận dạng** trong trình phát để app tự tải và nhận dạng mỗi tập khi bạn bấm ▶. Bản chữ hiện dần ở nút **📄 Bản chữ** (tập dài vài phút mới đủ). Mặc định tắt vì mỗi lần dùng tốn lượt Gemini và gửi âm thanh tới Google.

### Live transcript
Trong tab Podcast, mở **Live transcript**, chọn Anh hoặc Trung rồi **Bắt đầu**. App nghe qua micro, hiện chữ và bản dịch từng câu. Cần cho phép micro và nhận dạng giọng nói cho Safari. Nên phát podcast trên thiết bị khác hoặc bằng loa ngoài; phát ngay trong app trên cùng điện thoại có thể bị ngắt tiếng hoặc nhận dạng kém.

## Cách dùng
- Dán địa chỉ web (hoặc đoạn văn) → **Mở**.
- Khi gõ, app gợi ý trang yêu thích, trang vừa xem, trang phổ biến (`sites.js`) và bài Wikipedia; có nút tìm trên Google, Bing.
- **☆ Yêu thích** để lưu trang; xem lại ở màn hình đầu hoặc mục **Đã lưu**.
- Chạm một từ để tra; bôi đen cụm từ → **Tra cụm đã chọn**.
- **Phân tích câu**: nhận diện thành ngữ và cấu trúc.
- **Cài đặt**: nhập khóa Gemini API (tùy chọn) để AI giải thích mọi câu.

## Giới hạn
- Trang được hiện dạng chữ (đã bỏ bố cục, ảnh). Trang cần đăng nhập hoặc chặn bot có thể không mở được.
- Nội dung trang lấy qua r.jina.ai (không khóa: khoảng 20 yêu cầu/phút).
- Dịch thử lần lượt: Google Translate (không chính thức), Google dự phòng, MyMemory (miễn phí có hạn mức mỗi ngày). Kiểm tra trong **Cài đặt**.
- Từ điển Anh–Anh: dictionaryapi.dev.
- Bộ thành ngữ/ngữ pháp có sẵn còn nhỏ và nhận diện theo mẫu, có thể sai. Thêm mục mới trong `data.js`.
- Không đưa khóa API vào mã nguồn trên GitHub.
