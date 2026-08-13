from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class OptionItem(BaseModel):
    key: str # 'A', 'B', 'C', 'D'
    text: str

class ExtractedQuestion(BaseModel):
    id: int
    question: str
    options: List[str] # e.g. ["A. Phương án A", "B. Phương án B", "C. Phương án C", "D. Phương án D"]
    correctAnswer: int # 0 for A, 1 for B, 2 for C, 3 for D
    correctKey: str # 'A', 'B', 'C', or 'D'
    level: str # 'Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'
    levelColor: str # 'badge-success', 'badge-info', 'badge-warning', 'badge-danger'
    levelDesc: str # e.g. "Mức 1: Nhận diện khái niệm & định nghĩa cơ bản"
    stepByStep: List[str] # Step-by-step solution
    explanation: str # Comprehensive explanation
    subject: Optional[str] = "Toán học"
    source: Optional[str] = "Đề thi tải lên"
    confidenceScore: Optional[float] = 95.0

class ExamExtractionResponse(BaseModel):
    success: bool
    fileName: str
    subject: str
    totalQuestions: int
    levelCounts: Dict[str, int] # e.g. {"Nhận biết": 2, "Thông hiểu": 3, "Vận dụng": 2, "Vận dụng cao": 1}
    questions: List[ExtractedQuestion]
    message: Optional[str] = None

class SolveQuestionRequest(BaseModel):
    question: str
    subject: Optional[str] = "Toán học"
    useRag: Optional[bool] = True
    grade: Optional[str] = "Lớp 12"

class SolveQuestionResponse(BaseModel):
    success: bool
    isAutoSearchMode: bool
    level: str
    levelColor: str
    levelDesc: str
    subject: str
    question: str
    options: Optional[List[str]] = None
    correctKey: Optional[str] = None
    answer: str
    stepByStep: List[str]
    sourceDoc: str
    confidenceScore: float

class DocumentChunk(BaseModel):
    id: str
    text: str
    keywords: List[str]

class DocumentInfo(BaseModel):
    id: str
    name: str
    subject: str
    type: str # 'document' or 'image'
    fileType: str # 'pdf', 'docx', 'txt', 'png', etc.
    size: int
    uploadDate: str
    status: str # 'indexed' or 'processing'
    progress: int
    chunksCount: int
    chunks: List[DocumentChunk]
    previewUrl: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    subject: Optional[str] = "Tất cả môn"
    grade: Optional[str] = "Lớp 12"
    contextQuestion: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str
    sources: Optional[List[str]] = None
    subject: str

class GenerateQuizRequest(BaseModel):
    docId: Optional[str] = None
    docName: Optional[str] = None
    subject: Optional[str] = "Toán học"
    grade: Optional[str] = "Lớp 12"
    numQuestions: Optional[int] = 4
    difficultyMix: Optional[str] = "balanced" # 'balanced', 'Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'
    topicFocus: Optional[str] = None
    customText: Optional[str] = None

class GenerateQuizResponse(BaseModel):
    success: bool
    sourceDoc: str
    subject: str
    totalQuestions: int
    levelCounts: Dict[str, int]
    questions: List[ExtractedQuestion]
    message: Optional[str] = None
