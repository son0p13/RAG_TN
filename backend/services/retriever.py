from typing import List, Dict, Any, Optional
import re
from services.vector_store import query_vector_store, DOCUMENTS_REGISTRY
from models.schemas import CitationItem

CURRICULUM_BACKUP_KNOWLEDGE = {
    "cơ sở dữ liệu": (
        "Cơ sở dữ liệu (Database): Khóa chính (Primary Key) là một hoặc một tập hợp các thuộc tính dùng để xác định duy nhất mỗi bộ (bản ghi) trong bảng quan hệ. "
        "Khóa chính không được chứa giá trị NULL (Quy tắc toàn vẹn thực thể). Khóa ngoại (Foreign Key) dùng để liên kết các bảng và đảm bảo toàn vẹn tham chiếu. "
        "Chuẩn hóa dữ liệu (1NF, 2NF, 3NF, BCNF) nhằm giảm thiểu dư thừa dữ liệu và tránh dị thường thêm/xóa/sửa. "
        "Giao dịch (Transaction) tuân thủ 4 tính chất ACID (Atomicity, Consistency, Isolation, Durability) và kiểm soát đồng thời với khóa 2 pha (2PL)."
    ),
    "trí tuệ nhân tạo": (
        "Trí tuệ nhân tạo (AI): Thuật toán BFS (Breadth-First Search) là thuật toán tìm kiếm theo chiều rộng trên đồ thị hoặc cây. "
        "BFS sử dụng cấu trúc dữ liệu Hàng đợi (Queue - FIFO) để duyệt các đỉnh theo từng mức (level). "
        "Độ phức tạp thời gian của BFS là O(V + E) trong đó V là số đỉnh và E là số cạnh. "
        "Thuật toán DFS (Depth-First Search) tìm kiếm theo chiều sâu sử dụng Ngăn xếp (Stack - LIFO). "
        "Thuật toán A* kết hợp chi phí thực tế g(n) và hàm heuristic ước lượng h(n): f(n) = g(n) + h(n)."
    ),
    "lập trình python": (
        "Lập trình Python: Python là ngôn ngữ lập trình thông dịch, hướng đối tượng và đa năng. "
        "Các cấu trúc dữ liệu tích hợp sẵn: List (có thứ tự, có thể thay đổi), Tuple (bất biến), Dict (cặp key-value), Set (phần tử duy nhất). "
        "Hỗ trợ List Comprehension [x*2 for x in range(10) if x % 2 == 0], Generator, Lambda, Decorator và quản lý bộ nhớ tự động với Reference Counting và Garbage Collection."
    ),
    "mạng máy tính": (
        "Mạng máy tính: Mô hình OSI gồm 7 tầng (Vật lý, Liên kết dữ liệu, Mạng, Giao vận, Phiên, Trình diễn, Ứng dụng). "
        "Giao thức TCP (Transmission Control Protocol) là giao thức hướng kết nối, đảm bảo truyền dữ liệu tin cậy thông qua bắt tay 3 bước (3-way handshake). "
        "Giao thức UDP (User Datagram Protocol) là giao thức phi kết nối, tốc độ nhanh phù hợp cho truyền tải trực tiếp (streaming, gaming). "
        "Địa chỉ IP và phân chia mạng con (Subnetting) ở Tầng Mạng."
    ),
    "toán học": (
        "Toán học: Đạo hàm hàm hợp (e^u)' = u' * e^u. Hàm số đồng biến trên (a, b) khi f'(x) > 0. "
        "Tích phân, phương pháp tọa độ trong không gian Oxyz và công thức khoảng cách từ điểm đến mặt phẳng d = |Ax0 + By0 + Cz0 + D| / sqrt(A^2 + B^2 + C^2)."
    ),
    "lịch sử": (
        "Lịch sử: Chiến dịch Điện Biên Phủ (13/3/1954 - 7/5/1954). "
        "Đại tướng Võ Nguyên Giáp chuyển phương châm tác chiến từ 'Đánh nhanh thắng nhanh' sang 'Đánh chắc tiến chắc'. "
        "Thắng lợi buộc thực dân Pháp ký Hiệp định Giơ-ne-vơ lập lại hòa bình ở Đông Dương."
    )
}

def retrieve_rag_context(
    query: str,
    selected_doc_ids: Optional[List[str]] = None,
    subject: Optional[str] = None,
    top_k: int = 4
) -> Dict[str, Any]:
    """
    RAG Retrieval Engine:
    1. Checks if the query is a document summary request ('tóm tắt', 'tổng quan', 'kiến thức trọng tâm').
       If so, retrieves comprehensive chunks from the target document.
    2. Queries ChromaDB for Top-K semantic chunks.
    3. Builds formatted citations with document names, page numbers, and excerpts.
    4. Falls back to curriculum knowledge base if no vector store match is found.
    """
    q_lower = query.lower()
    is_summary_request = any(w in q_lower for w in ["tóm tắt", "tổng hợp", "kiến thức trọng tâm", "tổng quan", "nội dung chính", "khái quát", "toàn bộ", "summary", "review", "chương"])
    
    citations: List[CitationItem] = []
    sources_set = set()
    retrieved_texts: List[str] = []
    
    # 1. SPECIAL HANDLING: If summary request and specific document(s) targeted or mentioned in query
    if is_summary_request and DOCUMENTS_REGISTRY:
        matched_doc = None
        
        # Match by selected_doc_ids first
        if selected_doc_ids and len(selected_doc_ids) > 0 and selected_doc_ids[0] in DOCUMENTS_REGISTRY:
            matched_doc = DOCUMENTS_REGISTRY[selected_doc_ids[0]]
        else:
            # Match by doc name inside query (e.g., 'tóm tắt tài liệu CoSoDuLieu_ChuyenDe.pdf')
            for d_id, d_obj in DOCUMENTS_REGISTRY.items():
                if d_obj.name.lower() in q_lower or d_id.lower() in q_lower:
                    matched_doc = d_obj
                    break
                # Match by subject
                if d_obj.subject.lower() in q_lower:
                    matched_doc = d_obj
                    break

        # If matched doc found, fetch all chunks of this document for comprehensive summary
        if matched_doc:
            sources_set.add(matched_doc.name)
            for c in matched_doc.chunks:
                retrieved_texts.append(c.text)
                citations.append(CitationItem(
                    docId=matched_doc.id,
                    docName=matched_doc.name,
                    chunkIndex=c.chunkIndex,
                    pageNumber=c.pageNumber or 1,
                    excerpt=c.text[:180] + "..." if len(c.text) > 180 else c.text,
                    score=0.98
                ))
    
    # 2. STANDARD VECTOR RETRIEVAL (if not already populated by summary)
    if not retrieved_texts:
        results = query_vector_store(
            query_text=query,
            top_k=top_k if not is_summary_request else 8,
            selected_doc_ids=selected_doc_ids,
            subject=subject
        )
        
        if results:
            for r in results:
                meta = r.get("metadata", {})
                doc_name = meta.get("docName", "Tài liệu học tập")
                doc_id = meta.get("docId", "")
                page_num = meta.get("pageNumber", 1)
                chunk_idx = meta.get("chunkIndex", 0)
                score = r.get("score", 0.95)
                
                sources_set.add(doc_name)
                retrieved_texts.append(r["text"])
                
                excerpt = r["text"][:180] + "..." if len(r["text"]) > 180 else r["text"]
                citations.append(CitationItem(
                    docId=doc_id,
                    docName=doc_name,
                    chunkIndex=chunk_idx,
                    pageNumber=page_num,
                    excerpt=excerpt,
                    score=score
                ))
                
    # 3. Check in-memory store if ChromaDB has no docs yet
    if not retrieved_texts and DOCUMENTS_REGISTRY:
        target_docs = (
            [DOCUMENTS_REGISTRY[d] for d in selected_doc_ids if d in DOCUMENTS_REGISTRY]
            if selected_doc_ids
            else list(DOCUMENTS_REGISTRY.values())
        )
        
        q_words = set(query.lower().split())
        for doc in target_docs:
            for c in doc.chunks:
                c_text = c.text
                match_count = sum(1 for w in q_words if w in c_text.lower())
                if match_count > 0 or len(retrieved_texts) < 4:
                    sources_set.add(doc.name)
                    retrieved_texts.append(c_text)
                    citations.append(CitationItem(
                        docId=doc.id,
                        docName=doc.name,
                        chunkIndex=c.chunkIndex,
                        pageNumber=c.pageNumber or 1,
                        excerpt=c_text[:180] + "...",
                        score=0.92
                    ))
                    if len(retrieved_texts) >= (8 if is_summary_request else top_k):
                        break
                        
    # 4. Fallback to curriculum knowledge if completely empty
    if not retrieved_texts:
        matched_topic = "Tổng hợp"
        backup_content = ""
        
        for topic, content in CURRICULUM_BACKUP_KNOWLEDGE.items():
            if any(k in q_lower for k in topic.split()):
                matched_topic = topic.title()
                backup_content = content
                break
                
        if not backup_content:
            backup_content = CURRICULUM_BACKUP_KNOWLEDGE["cơ sở dữ liệu"]
            matched_topic = "Cơ sở dữ liệu & Công nghệ thông tin"
            
        sources_set.add(f"Cơ sở tri thức chuẩn: {matched_topic}")
        retrieved_texts.append(backup_content)
        citations.append(CitationItem(
            docName=f"Giáo trình chuẩn môn {matched_topic}",
            chunkIndex=1,
            pageNumber=1,
            excerpt=backup_content[:180] + "...",
            score=0.90
        ))
        
    context_str = "\n\n".join([f"[Đoạn {i+1}]: {t}" for i, t in enumerate(retrieved_texts)])
    
    return {
        "context": context_str,
        "retrieved_chunks": retrieved_texts,
        "citations": citations,
        "sources": list(sources_set)
    }
