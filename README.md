# HSK 3 Vocabulary Master
Mở `index.html` trực tiếp hoặc đẩy cả thư mục lên GitHub Pages (Settings → Pages → branch main, thư mục root). Không cần build.
- `data/vocab.json`: nguồn dữ liệu (603 từ). `data/vocab.js` là bản sao cùng nội dung, dùng khi mở bằng file:// (trình duyệt chặn fetch).
- `js/utils.js` chuẩn hóa/chấm điểm, `js/storage.js` LocalStorage, `js/app.js` giao diện và luồng chính.
## Dữ liệu
Nguồn PDF chỉ có: STT, chữ Hán, phiên âm, nghĩa, cấp HSK. Thiếu PartOfSpeech, Synonyms, Example, ExampleMeaning (để null). Hai dạng bài "chọn loại từ" tự bật khi trường PartOfSpeech có dữ liệu.
Nội dung giữ nguyên bản gốc, kể cả lỗi chính tả trong nguồn (vd: "thước đây", "thư viên", "bênh vực", "tóufǎ").
