import re
from typing import List, Dict, Any

def split_text_with_overlap(
    text: str,
    chunk_size: int = 800,
    overlap: int = 150
) -> List[str]:
    """
    Splits text into chunks of `chunk_size` characters with `overlap`
    while respecting paragraph and sentence boundaries.
    """
    clean_text = text.strip()
    if not clean_text:
        return []
    
    if len(clean_text) <= chunk_size:
        return [clean_text]
        
    chunks = []
    start = 0
    total_len = len(clean_text)
    
    while start < total_len:
        end = start + chunk_size
        
        if end >= total_len:
            chunks.append(clean_text[start:])
            break
            
        # Try to break at paragraph boundary first
        para_break = clean_text.rfind("\n\n", start + overlap, end)
        if para_break != -1 and para_break > start + overlap:
            chunk = clean_text[start:para_break].strip()
            chunks.append(chunk)
            start = para_break + 2 - overlap
            continue
            
        # Try sentence boundary (. ? !)
        sentence_break = -1
        for punct in [". ", "? ", "! ", ".\n", ";\n"]:
            pos = clean_text.rfind(punct, start + overlap, end)
            if pos > sentence_break:
                sentence_break = pos + len(punct)
                
        if sentence_break != -1:
            chunk = clean_text[start:sentence_break].strip()
            chunks.append(chunk)
            start = sentence_break - overlap
            continue
            
        # Fallback to whitespace boundary
        space_break = clean_text.rfind(" ", start + overlap, end)
        if space_break != -1:
            chunk = clean_text[start:space_break].strip()
            chunks.append(chunk)
            start = space_break + 1 - overlap
        else:
            chunks.append(clean_text[start:end].strip())
            start = end - overlap
            
        # Safeguard against infinite loop
        if start < 0:
            start = 0
            
    return [c for c in chunks if len(c.strip()) > 30]

def extract_keywords(chunk_text: str, top_n: int = 5) -> List[str]:
    """Extract domain keywords from a document chunk."""
    keywords = set()
    
    # 1. Quoted terms & acronyms
    quotes = re.findall(r'["\']([^"\']{3,30})["\']', chunk_text)
    keywords.update([q.strip() for q in quotes[:2]])
    
    # 2. Key phrases
    patterns = [
        r'\b(?:thuật toán|độ phức tạp|cấu trúc dữ liệu|khóa chính|khóa ngoại|chuẩn hóa|csdl|đồ thị|hàm số|đạo hàm|este|xà phòng hóa|điện biên phủ|hiệp định|chiến dịch)\s+[A-Za-z0-9_À-ỹ\+\-]+',
        r'\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b',
        r'\b(?:BFS|DFS|SQL|DBMS|RDBMS|HTML|CSS|JS|API|REST|ACID|CPU|RAM|ROM|O\(V\s*\+\s*E\)|O\(N\))\b'
    ]
    
    for pat in patterns:
        matches = re.findall(pat, chunk_text, re.IGNORECASE)
        for m in matches[:3]:
            m_clean = m.strip()
            if len(m_clean) >= 3 and len(m_clean) <= 35:
                keywords.add(m_clean)
                
    if not keywords:
        words = [w for w in re.findall(r'\b[A-Za-z0-9À-ỹ]{4,}\b', chunk_text) if len(w) > 3]
        keywords.update(words[:top_n])
        
    return list(keywords)[:top_n]
