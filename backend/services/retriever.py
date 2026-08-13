from typing import List, Dict, Any, Optional
from services.vector_store import query_vector_store, DOCUMENTS_REGISTRY
from models.schemas import CitationItem

CURRICULUM_BACKUP_KNOWLEDGE = {
    "cơ sở dữ liệu": (
        "Cơ sở dữ liệu (Database): Khóa chính (Primary Key) là một hoặc một tập hợp các thuộc tính dùng để xác định duy nhất mỗi bộ (bản ghi) trong bảng quan hệ. "
        "Khóa chính không được chứa giá trị NULL. Khóa ngoại (Foreign Key) dùng để liên kết các bảng. "
        "Chuẩn hóa dữ liệu (1NF, 2NF, 3NF, BCNF) nhằm giảm thiểu dư thừa dữ liệu và tránh dị thường thêm/xóa/sửa."
    ),
    "trí tuệ nhân tạo": (
        "Trí tuệ nhân tạo (AI): Thuật toán BFS (Breadth-First Search) là thuật toán tìm kiếm theo chiều rộng trên đồ thị hoặc cây. "
        "BFS sử dụng cấu trúc dữ liệu Hàng đợi (Queue - FIFO) để duyệt các đỉnh theo từng mức (level). "
        "Độ phức tạp thời gian của BFS là O(V + E) trong đó V là số đỉnh và E là số cạnh. "
        "Thuật toán DFS (Depth-First Search) tìm kiếm theo chiều sâu sử dụng Ngăn xếp (Stack - LIFO)."
    ),
    "lập trình python": (
        "Lập trình Python: Python là ngôn ngữ lập trình thông dịch, hướng đối tượng và đa năng. "
        "Các cấu trúc dữ liệu tích hợp sẵn: List (có thứ tự, có thể thay đổi), Tuple (bất biến), Dict (cặp key-value), Set (phần tử duy nhất). "
        "Hỗ trợ List Comprehension, Generator, Decorator và quản lý bộ nhớ tự động với Garbage Collection."
    ),
    "mạng máy tính": (
        "Mạng máy tính: Mô hình OSI gồm 7 tầng (Vật lý, Liên kết dữ liệu, Mạng, Giao vận, Phiên, Trình diễn, Ứng dụng). "
        "Giao thức TCP (Transmission Control Protocol) là giao thức hướng kết nối, đảm bảo truyền dữ liệu tin cậy thông qua bắt tay 3 bước (3-way handshake). "
        "Giao thức UDP (User Datagram Protocol) là giao thức phi kết nối, tốc độ nhanh phù hợp cho truyền tải trực tiếp (streaming, gaming)."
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
    1. Queries ChromaDB for Top-K semantic chunks.
    2. Builds formatted citations with document names, page numbers, and excerpts.
    3. Falls back to curriculum knowledge base if no vector store match is found.
    """
    results = query_vector_store(
        query_text=query,
        top_k=top_k,
        selected_doc_ids=selected_doc_ids,
        subject=subject
    )
    
    citations: List[CitationItem] = []
    sources_set = set()
    retrieved_texts: List[str] = []
    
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
            
    # Check in-memory store if ChromaDB has no docs yet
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
                if match_count > 0 or len(retrieved_texts) < 2:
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
                    if len(retrieved_texts) >= top_k:
                        break
                        
    # Fallback to curriculum knowledge if completely empty
    if not retrieved_texts:
        q_lower = query.lower()
        matched_topic = "Tổng hợp"
        backup_content = ""
        
        for topic, content in CURRICULUM_BACKUP_KNOWLEDGE.items():
            if any(k in q_lower for k in topic.split()):
                matched_topic = topic.title()
                backup_content = content
                break
                
        if not backup_content:
            backup_content = CURRICULUM_BACKUP_KNOWLEDGE["trí tuệ nhân tạo"]
            matched_topic = "Trí Tuệ Nhân Tạo & CTDL"
            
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
