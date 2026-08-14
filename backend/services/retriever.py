from typing import List, Dict, Any, Optional
import re
from services.vector_store import query_vector_store, DOCUMENTS_REGISTRY
from models.schemas import CitationItem

def retrieve_rag_context(
    query: str,
    selected_doc_ids: Optional[List[str]] = None,
    subject: Optional[str] = None,
    top_k: int = 4
) -> Dict[str, Any]:
    """
    Strict User-Document RAG Retrieval Engine:
    - Strictly searches within documents uploaded by the user.
    - If no documents have been uploaded yet, returns empty context.
    - If summarization is requested, extracts all chunks from the specified user document.
    """
    q_lower = query.lower()
    is_summary_request = any(w in q_lower for w in ["tóm tắt", "tổng hợp", "kiến thức trọng tâm", "tổng quan", "nội dung chính", "khái quát", "toàn bộ", "summary", "review", "chương"])
    
    citations: List[CitationItem] = []
    sources_set = set()
    retrieved_texts: List[str] = []
    
    # If no user documents uploaded at all
    if not DOCUMENTS_REGISTRY:
        return {
            "context": "Kho tài liệu hiện đang rỗng. Chưa có tệp tài liệu nào được người dùng tải lên.",
            "retrieved_chunks": [],
            "citations": [],
            "sources": []
        }
    
    # 1. SUMMARY RETRIEVAL: If user requests a summary of a specific uploaded document
    if is_summary_request:
        matched_doc = None
        
        # Match by selected_doc_ids
        if selected_doc_ids and len(selected_doc_ids) > 0 and selected_doc_ids[0] in DOCUMENTS_REGISTRY:
            matched_doc = DOCUMENTS_REGISTRY[selected_doc_ids[0]]
        else:
            # Match by doc name inside query
            for d_id, d_obj in DOCUMENTS_REGISTRY.items():
                if d_obj.name.lower() in q_lower or d_id.lower() in q_lower:
                    matched_doc = d_obj
                    break
                if d_obj.subject.lower() in q_lower:
                    matched_doc = d_obj
                    break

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
    
    # 2. STANDARD VECTOR RETRIEVAL from ChromaDB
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
                
    # 3. In-memory exact text search fallback across uploaded user documents
    if not retrieved_texts:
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
                        excerpt=c_text[:180] + "..." if len(c_text) > 180 else c_text,
                        score=0.92
                    ))
                    if len(retrieved_texts) >= (8 if is_summary_request else top_k):
                        break
                        
    context_str = "\n\n".join([f"[Đoạn {i+1}]: {t}" for i, t in enumerate(retrieved_texts)]) if retrieved_texts else "Không tìm thấy đoạn trích phù hợp trong các tài liệu đã tải lên."
    
    return {
        "context": context_str,
        "retrieved_chunks": retrieved_texts,
        "citations": citations,
        "sources": list(sources_set)
    }
