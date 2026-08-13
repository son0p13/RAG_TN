import os
import re
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings
from models import DocumentInfo, DocumentChunk

# Initialize ChromaDB client with persistent local storage
CHROMA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "chroma_db")
os.makedirs(CHROMA_DIR, exist_ok=True)

try:
    chroma_client = chromadb.PersistentClient(path=CHROMA_DIR)
    doc_collection = chroma_client.get_or_create_collection(
        name="rag_education_docs",
        metadata={"description": "Knowledge documents for RAG Q&A and Exam preparation"}
    )
except Exception as e:
    print(f"Warning: ChromaDB initialization fallback: {e}")
    chroma_client = None
    doc_collection = None

# In-memory document metadata storage
DOCUMENTS_STORE: Dict[str, DocumentInfo] = {}

# Default initial curriculum knowledge base for auto-search mode when no document is uploaded
CURRICULUM_KNOWLEDGE_BASE = {
    "Toán học": [
        {
            "topic": "Hàm số & Đạo hàm",
            "content": "Đạo hàm các hàm số mũ và logarit: (e^u)' = u' * e^u, (a^u)' = u' * a^u * ln(a), (ln|u|)' = u'/u, (log_a|u|)' = u' / (u * ln(a)). Khảo sát sự biến thiên: f'(x) > 0 hàm số đồng biến, f'(x) < 0 hàm số nghịch biến. Cực trị f'(x_0) = 0 và đổi dấu qua x_0.",
            "keywords": ["đạo hàm", "hàm số", "đồng biến", "nghịch biến", "cực trị", "e^x", "logarit"]
        },
        {
            "topic": "Nguyên hàm & Tích phân",
            "content": "Nguyên hàm cơ bản: int(x^n dx) = x^(n+1)/(n+1) + C (n != -1), int(1/x dx) = ln|x| + C, int(e^x dx) = e^x + C, int(cos x dx) = sin x + C, int(sin x dx) = -cos x + C. Tích phân từng phần: int(u dv) = u*v - int(v du).",
            "keywords": ["nguyên hàm", "tích phân", "diện tích", "thể tích", "từng phần"]
        },
        {
            "topic": "Hình học không gian Oxyz",
            "content": "Phương trình mặt phẳng: A(x - x0) + B(y - y0) + C(z - z0) = 0 với vecto pháp tuyến n=(A, B, C). Phương trình đường thẳng: (x - x0)/a = (y - y0)/b = (z - z0)/c. Mặt cầu: (x-a)^2 + (y-b)^2 + (z-c)^2 = R^2.",
            "keywords": ["oxyz", "mặt phẳng", "đường thẳng", "mặt cầu", "vecto", "khoảng cách"]
        }
    ],
    "Lịch sử": [
        {
            "topic": "Chiến dịch Điện Biên Phủ 1954",
            "content": "Chiến dịch Điện Biên Phủ diễn ra từ 13/3/1954 đến 7/5/1954. Đây là đỉnh cao của cuộc tiến công chiến lược Đông - Xuân 1953 - 1954. Quyết định lịch sử: Đại tướng Võ Nguyên Giáp chuyển phương châm tác chiến từ 'Đánh nhanh thắng nhanh' sang 'Đánh chắc tiến chắc'. Kết quả: tiêu diệt hoàn toàn tập đoàn cứ điểm Điện Biên Phủ, bắt sống tướng De Castries, buộc Pháp ký Hiệp định Giơ-ne-vơ 1954.",
            "keywords": ["Điện Biên Phủ", "1954", "Võ Nguyên Giáp", "Đánh chắc tiến chắc", "Đông - Xuân", "De Castries", "Giơ-ne-vơ"]
        },
        {
            "topic": "Cách mạng tháng Tám 1945",
            "content": "Tổng khởi nghĩa tháng Tám năm 1945 diễn ra nhanh chóng, thắng lợi trong vòng 15 ngày (từ 14/8 đến 28/8/1945). Ngày 2/9/1945, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa.",
            "keywords": ["Cách mạng tháng Tám", "1945", "Tuyên ngôn Độc lập", "Hồ Chí Minh", "Ba Đình"]
        },
        {
            "topic": "Đại thắng Mùa Xuân 1975",
            "content": "Cuộc Tổng tiến công và nổi dậy Xuân 1975 gồm 3 chiến dịch then chốt: Chiến dịch Tây Nguyên (mở màn đột phá), Chiến dịch Huế - Đà Nẵng, và Chiến dịch Hồ Chí Minh (giải phóng hoàn toàn Sài Gòn ngày 30/4/1975), thống nhất đất nước.",
            "keywords": ["1975", "Tây Nguyên", "Huế - Đà Nẵng", "Chiến dịch Hồ Chí Minh", "30/4/1975"]
        }
    ],
    "Hóa học": [
        {
            "topic": "Este - Lipit",
            "content": "Este có công thức phân tử tổng quát no, đơn chức, mạch hở: CnH2nO2 (n >= 2). Phản ứng thủy phân trong môi trường axit là phản ứng thuận nghịch: RCOOR' + H2O <=> RCOOH + R'OH (xúc tác H2SO4 đ, t°). Phản ứng xà phòng hóa (thủy phân trong môi trường kiềm): RCOOR' + NaOH -> RCOONa + R'OH (phản ứng một chiều). Etyl axetat: CH3COOC2H5 (M = 88).",
            "keywords": ["este", "lipit", "xà phòng hóa", "etyl axetat", "CH3COOC2H5", "thủy phân"]
        },
        {
            "topic": "Cacbohiđrat",
            "content": "Monosaccarit: Glucozơ và Fructozơ (C6H12O6). Đisaccarit: Saccarozơ (C12H22O11). Polisaccarit: Tinh bột và Xenlulozơ ((C6H10O5)n). Phản ứng tráng bạc: Glucozơ, Fructozơ (trong môi trường kiềm) phản ứng tráng bạc tỉ lệ 1 mol glucozơ -> 2 mol Ag.",
            "keywords": ["cacbohidrat", "glucozo", "fructozo", "saccarozo", "tinh bot", "xenlulozo", "tráng bạc"]
        },
        {
            "topic": "Kim loại kiềm & Kiềm thổ",
            "content": "Kim loại kiềm (nhóm IA: Li, Na, K, Rb, Cs): có tính khử rất mạnh, tác dụng mạnh với nước tạo dung dịch kiềm và giải phóng khí H2. Kim loại kiềm thổ (nhóm IIA: Be, Mg, Ca, Sr, Ba): Ca, Ba tan trong nước ở nhiệt độ thường tạo bazơ.",
            "keywords": ["kim loại kiềm", "natri", "kali", "kiềm thổ", "canxi", "nhôm", "sắt"]
        }
    ],
    "Vật lý": [
        {
            "topic": "Dao động cơ",
            "content": "Phương trình dao động điều hòa: x = A*cos(omega*t + phi). Vận tốc v = x' = -omega*A*sin(omega*t + phi), sớm pha pi/2 so với li độ. Gia tốc a = v' = -omega^2*x, ngược pha với li độ. Con lắc lò xo: chu kỳ T = 2*pi*sqrt(m/k). Con lắc đơn: T = 2*pi*sqrt(l/g).",
            "keywords": ["dao động điều hòa", "con lắc lò xo", "con lắc đơn", "chu kỳ", "tần số", "biên độ"]
        },
        {
            "topic": "Sóng cơ & Sóng âm",
            "content": "Bước sóng: lambda = v * T = v / f. Giao thoa sóng: cực đại khi d2 - d1 = k * lambda, cực tiểu khi d2 - d1 = (k + 0.5) * lambda. Sóng dừng hai đầu cố định: l = k * lambda / 2.",
            "keywords": ["sóng cơ", "bước sóng", "giao thoa", "sóng dừng", "cực đại", "cực tiểu"]
        },
        {
            "topic": "Dòng điện xoay chiều",
            "content": "Mạch RLC nối tiếp: Tổng trở Z = sqrt(R^2 + (Z_L - Z_C)^2). Hiện tượng cộng hưởng điện khi Z_L = Z_C <=> omega = 1/sqrt(L*C), lúc này Z_min = R và I_max.",
            "keywords": ["xoay chiều", "rlc", "tổng trở", "cộng hưởng", "công suất"]
        }
    ],
    "Sinh học": [
        {
            "topic": "Di truyền học Mendel & ADN",
            "content": "Cấu trúc ADN gồm 4 loại nuclêôtit: A, T, G, X theo nguyên tắc bổ sung: A liên kết với T (2 liên kết H), G liên kết với X (3 liên kết H). Nhân đôi ADN theo nguyên tắc bán bảo tồn. Quy luật phân ly độc lập của Menđen: F2 xuất hiện tỉ lệ kiểu hình (3:1)^n, ví dụ 9:3:3:1 đối với 2 cặp gen.",
            "keywords": ["adn", "gen", "menđen", "phân ly độc lập", "nuclêôtit", "đột biến"]
        }
    ],
    "Địa lý": [
        {
            "topic": "Địa lý Tự nhiên & Kinh tế Việt Nam",
            "content": "Vị trí địa lý Việt Nam: nằm ở rìa phía đông của bán đảo Đông Dương, gần trung tâm khu vực Đông Nam Á. Khí hậu nhiệt đới ẩm gió mùa có mùa đông lạnh ở miền Bắc. Địa hình 3/4 là đồi núi, đồng bằng chiếm 1/4 diện tích.",
            "keywords": ["địa lý việt nam", "khí hậu", "gió mùa", "đồi núi", "đồng bằng sông cửu long", "kinh tế"]
        }
    ],
    "Tiếng Anh": [
        {
            "topic": "English Grammar & Tenses",
            "content": "Passive Voice: S + be + V3/ed + (by O). Conditional sentences: Type 1 (Real in present/future): If + S + V(s/es), S + will + V. Type 2 (Unreal in present): If + S + V2/ed (were), S + would + V. Type 3 (Unreal in past): If + S + had + V3/ed, S + would have + V3/ed.",
            "keywords": ["grammar", "tenses", "passive voice", "conditional", "if", "relative clause"]
        }
    ]
}

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 80) -> List[str]:
    """Splits text into overlapping semantic chunks."""
    sentences = re.split(r'(?<=[.!?\n])\s+', text)
    chunks = []
    current_chunk = []
    current_len = 0
    
    for sentence in sentences:
        s_len = len(sentence)
        if current_len + s_len > chunk_size and current_chunk:
            chunks.append(" ".join(current_chunk))
            # keep small overlap
            if len(current_chunk) > 1:
                current_chunk = current_chunk[-1:]
                current_len = len(current_chunk[0])
            else:
                current_chunk = []
                current_len = 0
        current_chunk.append(sentence)
        current_len += s_len
        
    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return [c.strip() for c in chunks if len(c.strip()) > 20]

def extract_keywords_from_chunk(chunk: str, subject: str = "Tổng hợp") -> List[str]:
    """Extracts top keywords for a chunk."""
    words = re.findall(r'\b[A-Za-zÀ-ỹ0-9_]{3,}\b', chunk)
    # Stopwords filter
    stopwords = {"trong", "những", "được", "người", "trên", "dưới", "chúng", "không", "thành", "nhiều", "cũng", "đang", "đã", "sẽ", "theo", "này", "đến"}
    filtered = [w for w in words if w.lower() not in stopwords]
    
    # Frequency
    freq = {}
    for w in filtered:
        freq[w] = freq.get(w, 0) + 1
    
    sorted_words = sorted(freq.items(), key=lambda x: x[1], reverse=True)
    keywords = [k for k, _ in sorted_words[:4]]
    if subject and subject not in keywords:
        keywords.insert(0, subject)
    return keywords[:4]

def index_document_in_chroma(doc: DocumentInfo):
    """Indexes document chunks into ChromaDB and local store."""
    DOCUMENTS_STORE[doc.id] = doc
    
    if doc_collection is not None and doc.chunks:
        try:
            ids = [f"{doc.id}_c{i}" for i in range(len(doc.chunks))]
            documents = [c.text for c in doc.chunks]
            metadatas = [{"doc_id": doc.id, "name": doc.name, "subject": doc.subject} for _ in doc.chunks]
            doc_collection.upsert(
                ids=ids,
                documents=documents,
                metadatas=metadatas
            )
        except Exception as e:
            print(f"Error adding to ChromaDB: {e}")

def search_rag_knowledge(query: str, subject: Optional[str] = None, top_k: int = 3) -> Dict[str, Any]:
    """
    Searches uploaded documents via ChromaDB. If none match or no documents uploaded,
    searches the built-in curriculum knowledge base.
    """
    # 1. Try search in uploaded documents
    matched_chunks = []
    source_type = "auto_curriculum"
    source_name = "Cơ sở Tri thức Chuẩn SGK"
    
    if doc_collection is not None:
        try:
            count = doc_collection.count()
            if count > 0:
                results = doc_collection.query(
                    query_texts=[query],
                    n_results=min(top_k, count)
                )
                if results and results.get("documents") and len(results["documents"][0]) > 0:
                    matched_docs = results["documents"][0]
                    matched_metas = results["metadatas"][0] if results.get("metadatas") else []
                    
                    for idx, doc_text in enumerate(matched_docs):
                        meta = matched_metas[idx] if idx < len(matched_metas) else {}
                        matched_chunks.append({
                            "text": doc_text,
                            "doc_name": meta.get("name", "Tài liệu đã tải lên"),
                            "subject": meta.get("subject", subject or "Chung")
                        })
                    source_type = "uploaded_doc"
                    source_name = matched_chunks[0]["doc_name"]
        except Exception as e:
            print(f"Error searching ChromaDB: {e}")

    # 2. Fallback to built-in curriculum knowledge base if no uploaded doc matched
    if not matched_chunks:
        sub_key = subject if subject in CURRICULUM_KNOWLEDGE_BASE else None
        
        # Check all subjects if not specified or specified
        candidates = []
        if sub_key:
            candidates.extend(CURRICULUM_KNOWLEDGE_BASE[sub_key])
        else:
            for s_list in CURRICULUM_KNOWLEDGE_BASE.values():
                candidates.extend(s_list)
                
        # Simple keyword matching score
        q_lower = query.lower()
        scored = []
        for item in candidates:
            score = 0
            for kw in item.get("keywords", []):
                if kw.lower() in q_lower:
                    score += 3
            # Check overlap in content
            words = q_lower.split()
            for w in words:
                if len(w) > 2 and w in item["content"].lower():
                    score += 1
            if score > 0:
                scored.append((score, item))
                
        scored.sort(key=lambda x: x[0], reverse=True)
        for _, item in scored[:top_k]:
            matched_chunks.append({
                "text": item["content"],
                "topic": item["topic"],
                "doc_name": f"Hệ thống SGK Bộ GD&ĐT ({subject or 'Tất cả môn'})"
            })
            
        source_type = "auto_curriculum"
        source_name = f"🌐 AI Tra cứu Tự động (Hệ thống SGK Bộ GD&ĐT môn {subject or 'Toán học'})"

    return {
        "source_type": source_type,
        "source_name": source_name,
        "chunks": matched_chunks
    }
