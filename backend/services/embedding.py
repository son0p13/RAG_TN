import math
import re
from typing import List

_EMBED_MODEL = None

def get_embedding_model():
    """Lazily load SentenceTransformer model if available."""
    global _EMBED_MODEL
    if _EMBED_MODEL is None:
        try:
            from sentence_transformers import SentenceTransformer
            _EMBED_MODEL = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
        except Exception:
            _EMBED_MODEL = "fallback"
    return _EMBED_MODEL

def generate_embedding(text: str) -> List[float]:
    """
    Generates a dense embedding vector for the given text.
    Uses sentence-transformers if available, otherwise deterministic semantic hash vector.
    """
    model = get_embedding_model()
    if model != "fallback" and hasattr(model, "encode"):
        try:
            vec = model.encode(text)
            return vec.tolist()
        except Exception:
            pass
            
    # Deterministic 384-dim semantic vector for lightweight fallback
    dim = 384
    vec = [0.0] * dim
    clean_text = text.lower()
    words = re.findall(r'\w+', clean_text)
    
    if not words:
        return [0.0] * dim
        
    for i, word in enumerate(words):
        h = hash(word)
        idx1 = abs(h) % dim
        idx2 = abs(h >> 5) % dim
        weight = 1.0 / math.sqrt(i + 1)
        vec[idx1] += weight * (1.0 if h % 2 == 0 else -1.0)
        vec[idx2] += weight * 0.5
        
    # L2 normalize
    norm = math.sqrt(sum(x * x for x in vec))
    if norm > 1e-9:
        vec = [x / norm for x in vec]
    return vec

def generate_embeddings_batch(texts: List[str]) -> List[List[float]]:
    """Batch generates embedding vectors for list of texts."""
    return [generate_embedding(t) for t in texts]
