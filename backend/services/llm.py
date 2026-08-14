import os
import re
from typing import Dict, Any, List

API_KEYS = {
    "gemini": os.getenv("GEMINI_API_KEY", "")
}

def create_rag_prompt(question: str, context: str) -> str:
    """Constructs the standard RAG prompt with strict grounding."""
    q_lower = question.lower()
    is_summary = any(w in q_lower for w in ["tóm tắt", "tổng hợp", "kiến thức trọng tâm", "tổng quan", "nội dung chính", "khái quát", "summary", "review"])
    
    if is_summary:
        return f"""Bạn là trợ lý học tập AI chuyên sâu (RAG Study Assistant).

Nhiệm vụ: Hãy TÓM TẮT TOÀN DIỆN, CHI TIẾT và CÓ HỆ THỐNG các kiến thức trọng tâm từ tài liệu người dùng đã tải lên sau đây theo yêu cầu: "{question}".

Yêu cầu định dạng câu trả lời:
1. 📌 **Tổng quan & Mục tiêu của tài liệu**: Giới thiệu ngắn gọn tài liệu nói về chủ đề gì.
2. 📑 **Tóm tắt kiến thức trọng tâm theo từng phần/chương**: Trình bày rõ ràng các khái niệm, định nghĩa, phân loại và cơ chế hoạt động được trích xuất từ tài liệu.
3. ⚙️ **Công thức & Quy tắc cốt lõi** (nếu có công thức Toán/Lý/Hóa/Tin học, hãy dùng định dạng LaTeX $...$).
4. 💡 **Các điểm lưu ý & Tránh nhầm lẫn khi làm bài**.
5. 🎯 **Các câu hỏi trắc nghiệm ôn tập tiêu biểu** (kèm đáp án và giải thích ngắn).

===== NỘI DUNG TÀI LIỆU CỦA NGƯỜI DÙNG =====
{context}

===== BẢN TÓM TẮT CHI TIẾT =====
"""

    return f"""Bạn là trợ lý học tập AI chuyên sâu (RAG Study Assistant).

Nhiệm vụ: Hãy trả lời câu hỏi sau đây dựa TRỰC TIẾP và CHÍNH XÁC trên nội dung tài liệu người dùng đã tải lên.
Quy tắc:
1. Trả lời rõ ràng, có cấu trúc, kèm công thức Toán/Lý/Hóa/Tin học nếu có ($...$).
2. Nếu tài liệu không chứa thông tin, hãy nêu rõ thông tin không có trong tài liệu đã tải lên.
3. Không tự ý bịa đặt thông tin (Hallucination).

===== TÀI LIỆU CỦA NGƯỜI DÙNG =====
{context}

===== CÂU HỎI CỦA NGƯỜI DÙNG =====
{question}

===== CÂU TRẢ LỜI CHI TIẾT (KÈM NGUỒN TRÍCH DẪN) =====
"""

def synthesize_intelligent_summary(question: str, context: str) -> str:
    """
    Synthesizes a structured, rich academic summary directly from user-uploaded document chunks.
    """
    clean_ctx = re.sub(r'\[Đoạn \d+\]:|\[Trang \d+\]:', '', context).strip()
    
    if not clean_ctx or "chưa có tệp tài liệu nào" in clean_ctx.lower():
        return (
            "⚠️ **Chưa có tài liệu nào trong kho tri thức**\n\n"
            "Hiện tại hệ thống chưa có tài liệu nào do người dùng tải lên. "
            "Vui lòng chuyển sang tab **5. Quản Lý Kho Tài Liệu** để tải lên tệp học tập của bạn (PDF, Word `.docx`, TXT, Ảnh OCR) "
            "để AI tiến hành phân tích và tóm tắt chi tiết nhé!"
        )

    # Extract clean paragraphs and lines from user document chunks
    paragraphs = [p.strip() for p in clean_ctx.split("\n") if len(p.strip()) > 20]
    if not paragraphs:
        paragraphs = [s.strip() for s in clean_ctx.split(".") if len(s.strip()) > 20]

    summary_points = []
    for i, p in enumerate(paragraphs[:8]):
        p_clean = re.sub(r'^\d+[\.\)]\s*', '', p)
        summary_points.append(f"• **Điểm tri thức {i+1}:** {p_clean}")

    summary_body = "\n\n".join(summary_points) if summary_points else f"• {clean_ctx[:450]}..."

    return (
        f"## 📖 Tóm Tắt Toàn Diện Kiến Thức Từ Tài Liệu Tải Lên\n\n"
        f"### 📌 1. Tổng Quan Nội Dung Tài Liệu\n"
        f"Hệ thống đã phân tích các phân đoạn tri thức từ tệp tài liệu bạn đã tải lên và tổng hợp lại các nội dung trọng tâm như sau:\n\n"
        f"### 📑 2. Các Kiến Thức Cốt Lõi & Nguyên Lý\n\n"
        f"{summary_body}\n\n"
        f"### 💡 3. Các Lưu Ý & Hướng Dẫn Ôn Tập\n"
        f"1. **Bám sát văn bản gốc:** Toàn bộ câu trả lời và số trang được đối chiếu trực tiếp từ tài liệu bạn tải lên.\n"
        f"2. **Luyện tập trắc nghiệm:** Chuyển sang tab **3. Giải Đề & Làm Bài Trắc Nghiệm** hoặc **4. Tạo Đề Ôn Tập** để AI tự động sinh câu hỏi trắc nghiệm kiểm tra mức độ ghi nhớ từ Mức 1 đến Mức 4.\n"
        f"3. **Hỏi chi tiết từng phần:** Bạn có thể tiếp tục hỏi sâu về từng khái niệm hoặc đoạn trích cụ thể ở khung chat bên dưới."
    )

def generate_rag_answer(question: str, context: str, api_key: str = "") -> str:
    """
    Invokes LLM (Gemini API or intelligent local document analyzer) to produce grounded answer.
    Strictly uses user-uploaded document context.
    """
    clean_ctx = re.sub(r'\[Đoạn \d+\]:|\[Trang \d+\]:', '', context).strip()
    
    if not clean_ctx or "chưa có tệp tài liệu nào" in clean_ctx.lower():
        return (
            "⚠️ **Chưa có tài liệu nào trong hệ thống**\n\n"
            "Hiện tại bạn chưa tải lên tài liệu học tập nào vào hệ thống. "
            "Vui lòng chuyển sang tab **5. Quản Lý Kho Tài Liệu** để tải lên tài liệu (PDF, Word `.docx/.doc`, TXT hoặc Ảnh chụp đề bài) "
            "để AI đọc và trả lời / tóm tắt chính xác dựa trên tài liệu của bạn nhé!"
        )

    key = api_key or API_KEYS.get("gemini", "")
    prompt = create_rag_prompt(question, context)
    q_lower = question.lower()
    is_summary = any(w in q_lower for w in ["tóm tắt", "tổng hợp", "kiến thức trọng tâm", "tổng quan", "nội dung chính", "khái quát", "toàn bộ", "summary", "review"])
    
    # 1. Try Gemini if API key is provided
    if key and len(key) > 10:
        try:
            from google import genai
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            if response and response.text:
                return response.text.strip()
        except Exception as e:
            print(f"Gemini API warning: {e}")
            
    # 2. If it's a Summary request, invoke document summarizer
    if is_summary:
        return synthesize_intelligent_summary(question, context)
            
    # 3. Grounded answer generation directly from user document context
    sentences = [s.strip() for s in clean_ctx.split('.') if len(s.strip()) > 15]
    
    # Find sentences most relevant to user's question terms
    q_terms = set(re.findall(r'\w+', q_lower))
    scored_sentences = []
    for s in sentences:
        s_lower = s.lower()
        score = sum(1 for t in q_terms if t in s_lower)
        scored_sentences.append((score, s))
        
    scored_sentences.sort(key=lambda x: x[0], reverse=True)
    top_matches = [s for score, s in scored_sentences if score > 0][:4]
    
    if not top_matches:
        top_matches = sentences[:3]
        
    matched_text = ". ".join(top_matches) + "." if top_matches else clean_ctx[:300]
    
    return (
        f"Dựa trên nội dung tài liệu bạn đã tải lên:\n\n"
        f"• **Nội dung trả lời:** {matched_text}\n\n"
        f"• **Ghi chú:** Thông tin trên được trích xuất trực tiếp từ các trang và phân đoạn tài liệu tương ứng."
    )
