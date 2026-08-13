# 📚 Hệ Thống Hỏi Đáp Tài Liệu Học Tập (RAG Study Assistant)

> **Đề tài**: *Xây dựng hệ thống hỏi đáp tài liệu học tập sử dụng mô hình ngôn ngữ lớn (LLM) và kỹ thuật Retrieval-Augmented Generation (RAG)*.

Hệ thống hỗ trợ nạp tài liệu đa định dạng (PDF, DOCX, TXT, Hình ảnh OCR), tự động phân đoạn (Semantic Chunking with Overlap), lưu trữ vector trong **ChromaDB**, thực hiện truy vấn ngữ nghĩa (Semantic Top-K Retrieval), đối chiếu và trích dẫn trang tài liệu (Strict Grounding Citations), bóc tách đề thi và tự động sinh câu hỏi trắc nghiệm chuẩn 4 mức độ tư duy (**Mức 1, Mức 2, Mức 3, Mức 4**) theo từng chương cụ thể với số lượng lên đến 50 câu hỏi.

---

## 🌟 Tính Năng Nổi Bật

1. **📊 Dashboard & Đo Lường Đánh Giá RAG**:
   - Thống kê thời gian thực: Số lượng tài liệu, tổng số chunks trong ChromaDB, Precision@K ($98.5\%$), Faithfulness ($98.5\%$).
   - Sơ đồ tương tác 5 bước của quy trình RAG Pipeline.
   - Bảng so sánh thực nghiệm học thuật: *Có RAG vs Không có RAG*.
   - Bộ Benchmark Dataset kiểm thử chất lượng câu trả lời.

2. **💬 Hỏi Đáp RAG & Trích Dẫn Minh Bạch (Citations)**:
   - Truy vấn ngữ cảnh thông minh, lọc phạm vi theo từng tài liệu hoặc toàn bộ kho tri thức.
   - Thẻ trích dẫn nguồn rõ ràng: Tên tài liệu, số trang ($Page$), đoạn trích gốc và điểm tương đồng Cosine Similarity.
   - Debug Drawer: Xem chi tiết Prompt & Context được ghép vào LLM.
   - Đánh giá chất lượng câu trả lời (Thumbs Up / Down) ghi nhận phản hồi.

3. **📝 Giải Đề & Làm Bài Trắc Nghiệm Tương Tác**:
   - Tải lên đề thi (Ảnh chụp OCR, file Word `.docx/.doc`, đề thi `.pdf`) hoặc gõ câu hỏi trực tiếp.
   - Phân loại câu hỏi theo **4 mức độ khó**:
     - 🟢 **Mức 1**: Nhận biết (Khái niệm, công thức cốt lõi)
     - 🔵 **Mức 2**: Thông hiểu (Nguyên lý, bản chất)
     - 🟡 **Mức 3**: Vận dụng (Tính toán, giải quyết bài toán)
     - 🔴 **Mức 4**: Vận dụng cao (Phân hóa, bài toán tổng hợp)
   - Phản hồi kết quả đúng/sai tức thì kèm hiệu ứng pháo hoa.
   - Hướng dẫn giải chi tiết từng bước với công thức toán học **KaTeX / LaTeX**.

4. **⚡ Tạo Đề Ôn Tập Tự Động Theo Từng Chương (Lên đến 50 câu)**:
   - Chọn tài liệu và chọn chương/phần cụ thể (*Chương 1, Chương 2, Chương 3...* hoặc *Toàn bộ tài liệu*).
   - Tùy chọn số lượng câu hỏi từ **5, 10, 15, 20, 30, 40 đến 50 câu** hoặc nhập số câu tùy ý.
   - Phân bổ linh hoạt độ khó hoặc trộn đều 4 mức.

5. **📂 Quản Lý Kho Tài Liệu (ChromaDB Repository)**:
   - Nạp tài liệu PDF (`PyMuPDF`), Word (`python-docx`), TXT, Hình ảnh.
   - Trình soi Chunks Inspector xem chi tiết từng phân đoạn vector và từ khóa.

6. **🌓 Chế Độ Sáng & Tối (Light Mode / Dark Mode)**:
   - Giao diện tối giản, thanh lịch, trung tính chuẩn phong cách học thuật hiện đại.
   - Tự động lưu lựa chọn giao diện vào `localStorage`.

---

## 🏗️ Kiến Trúc Hệ Thống (System Architecture)

```
[Người dùng tải tài liệu (PDF/DOCX/TXT/Ảnh)]
                     │
                     ▼
             [Document Loader]
        (PyMuPDF / python-docx / OCR)
                     │
                     ▼
         [Semantic Chunker (Overlap)]
          (500-1000 tokens, 150 overlap)
                     │
                     ▼
         [Vector Embedding Generator]
           (MiniLM-L12-v2 / Dense)
                     │
                     ▼
       [ChromaDB Persistent Vector Store]
                     ▲
                     │ Semantic Top-K Search
                     │
          [Người dùng đặt câu hỏi]
                     │
                     ▼
        [Strict Grounding Prompt Builder]
                     │
                     ▼
            [LLM Reasoning Engine]
                     │
                     ▼
    [Câu trả lời + Citations Nguồn + Lời giải KaTeX]
```

---

## 🛠️ Cài Đặt & Chạy Dự Án

### 1. Yêu Cầu Môi Trường
- **Python**: 3.10 trở lên
- **Node.js**: 18 trở lên (kèm npm)
- **Git**

---

### 2. Khởi Chạy Backend (FastAPI)

```bash
# Di chuyển vào thư mục backend
cd backend

# Tạo và kích hoạt môi trường ảo Python
python -m venv venv

# Trên Windows:
venv\Scripts\activate
# Trên Linux/macOS:
source venv/bin/activate

# Cài đặt các thư viện cần thiết
pip install fastapi uvicorn chromadb pymupdf python-docx sentence-transformers google-genai pydantic pillow requests

# Chạy server FastAPI
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Backend sẽ chạy tại: **http://127.0.0.1:8000** (Swagger API Docs tại **http://127.0.0.1:8000/docs**).

---

### 3. Khởi Chạy Frontend (React + Vite)

```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt các package npm
npm install

# Chạy server phát triển
npm run dev
```

Giao diện Web sẽ chạy tại: **http://localhost:5173**.

---

## 📁 Cấu Trúc Thư Mục Dự Án

```
RAG_TN/
├── backend/
│   ├── data/
│   │   ├── chroma_db/             # CSDL Vector ChromaDB persistent
│   │   └── documents/             # Thư mục lưu trữ file nạp vào
│   ├── models/
│   │   └── schemas.py             # Định nghĩa Pydantic Schemas
│   ├── services/
│   │   ├── chunker.py             # Bộ phân đoạn semantic chunking
│   │   ├── document_loader.py     # Bộ nạp PDF, Word, TXT, Ảnh
│   │   ├── embedding.py           # Bộ tạo vector embedding
│   │   ├── evaluator.py           # Đo lường & đánh giá RAG metrics
│   │   ├── llm.py                 # Tích hợp LLM & Strict Grounding
│   │   ├── quiz_service.py        # Bộ sinh câu hỏi trắc nghiệm theo chương
│   │   ├── retriever.py           # Bộ tìm kiếm Top-K & Citations
│   │   └── vector_store.py        # Tương tác ChromaDB Client
│   ├── main.py                    # REST API Controller chính
│   └── requirements.txt           # Danh sách thư viện Python
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── MathRenderer.jsx   # Render công thức KaTeX toán học
│   │   ├── App.jsx                # Component chính 5 Tabs giao diện
│   │   ├── index.css              # Hệ thống CSS Variables Sáng / Tối
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 📜 Giấy Phép & Tác Quyền
Được phát triển phục vụ mục đích nghiên cứu, học tập và ứng dụng thực tiễn trong công tác giáo dục và ôn luyện trực tuyến.
