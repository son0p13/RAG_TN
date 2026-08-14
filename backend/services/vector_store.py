import os
import chromadb
from typing import List, Dict, Any, Optional
from services.embedding import generate_embeddings_batch, generate_embedding

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "chroma")
os.makedirs(DB_PATH, exist_ok=True)

chroma_client = chromadb.PersistentClient(path=DB_PATH)
collection = chroma_client.get_or_create_collection(
    name="study_rag_collection",
    metadata={"hnsw:space": "cosine"}
)

DOCUMENTS_REGISTRY: Dict[str, Any] = {}

def clear_all_vector_store():
    """Clears all vectors and registry documents."""
    global collection
    try:
        chroma_client.delete_collection(name="study_rag_collection")
    except Exception:
        pass
    collection = chroma_client.get_or_create_collection(
        name="study_rag_collection",
        metadata={"hnsw:space": "cosine"}
    )
    DOCUMENTS_REGISTRY.clear()

def add_chunks_to_vector_store(
    doc_id: str,
    doc_name: str,
    subject: str,
    chunks: List[Dict[str, Any]]
):
    """Adds document chunks with dense embeddings and metadata to ChromaDB."""
    if not chunks:
        return
        
    ids = []
    texts = []
    metadatas = []
    
    for c in chunks:
        chunk_id = f"{doc_id}_{c.get('chunkIndex', 0)}"
        ids.append(chunk_id)
        texts.append(c["text"])
        metadatas.append({
            "docId": doc_id,
            "docName": doc_name,
            "subject": subject,
            "chunkIndex": c.get("chunkIndex", 0),
            "pageNumber": c.get("pageNumber", 1)
        })
        
    embeddings = generate_embeddings_batch(texts)
    
    collection.upsert(
        ids=ids,
        documents=texts,
        embeddings=embeddings,
        metadatas=metadatas
    )

def query_vector_store(
    query_text: str,
    top_k: int = 4,
    selected_doc_ids: Optional[List[str]] = None,
    subject: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Performs semantic vector search on ChromaDB with optional multi-document filtering.
    """
    if collection.count() == 0:
        return []
        
    query_vec = generate_embedding(query_text)
    
    where_filter = None
    if selected_doc_ids and len(selected_doc_ids) == 1:
        where_filter = {"docId": selected_doc_ids[0]}
    elif selected_doc_ids and len(selected_doc_ids) > 1:
        where_filter = {"docId": {"$in": selected_doc_ids}}
    elif subject and subject != "Tất cả môn":
        where_filter = {"subject": subject}
        
    try:
        kwargs = {
            "query_embeddings": [query_vec],
            "n_results": min(top_k, max(1, collection.count()))
        }
        if where_filter:
            kwargs["where"] = where_filter
            
        results = collection.query(**kwargs)
        
        retrieved = []
        if results and results.get("documents") and len(results["documents"]) > 0:
            docs = results["documents"][0]
            metas = results["metadatas"][0] if results.get("metadatas") else [{}] * len(docs)
            dists = results["distances"][0] if results.get("distances") else [0.1] * len(docs)
            
            for i in range(len(docs)):
                retrieved.append({
                    "text": docs[i],
                    "metadata": metas[i],
                    "score": round(1.0 - (dists[i] if dists[i] is not None else 0.1), 3)
                })
        return retrieved
    except Exception as e:
        print(f"Vector search warning: {e}")
        return []

def delete_doc_from_vector_store(doc_id: str):
    """Deletes all chunks of a document from ChromaDB."""
    try:
        collection.delete(where={"docId": doc_id})
    except Exception as e:
        print(f"ChromaDB delete error: {e}")
