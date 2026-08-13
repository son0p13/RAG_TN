import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class DocumentChunk(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    docId: str
    docName: str
    chunkIndex: int = 0
    text: str
    keywords: List[str] = []
    pageNumber: Optional[int] = 1
    chapter: Optional[str] = None

class DocumentInfo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    subject: str = "Công nghệ thông tin"
    fileType: str = "pdf"
    size: int = 0
    uploadDate: str = ""
    status: str = "indexed"
    previewUrl: Optional[str] = None
    chunksCount: int = 0
    chapters: List[Dict[str, str]] = []
    chunks: List[DocumentChunk] = []

class ExtractedQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    correctAnswer: int
    correctKey: str
    level: str  # Mức 1, Mức 2, Mức 3, Mức 4
    levelColor: str = "badge"
    levelDesc: str
    chapter: Optional[str] = None
    stepByStep: List[str]
    explanation: str
    subject: str
    source: str
    confidenceScore: float = 98.0

class ExamExtractionResponse(BaseModel):
    success: bool
    totalQuestions: int
    subject: str
    fileName: str
    levelCounts: Dict[str, int]
    questions: List[ExtractedQuestion]

class CitationItem(BaseModel):
    docId: Optional[str] = None
    docName: str
    chunkIndex: int = 0
    pageNumber: Optional[int] = 1
    excerpt: str
    score: float = 0.95

class RAGQueryRequest(BaseModel):
    query: str
    selectedDocIds: Optional[List[str]] = None
    subject: Optional[str] = "Tất cả môn"
    topK: int = 4

class RAGQueryResponse(BaseModel):
    query: str
    answer: str
    sources: List[str]
    citations: List[CitationItem] = []
    promptUsed: str = ""
    retrievedChunks: List[str] = []
    confidenceScore: float = 96.5

class GenerateQuizRequest(BaseModel):
    docId: Optional[str] = None
    docName: Optional[str] = None
    customText: Optional[str] = None
    subject: Optional[str] = "Cơ sở dữ liệu"
    grade: Optional[str] = "Đại học / THPT"
    chapter: Optional[str] = "all"  # "all" or specific chapter ID/name
    numQuestions: Optional[int] = 10
    difficultyMix: Optional[str] = "balanced"  # balanced, Mức 1, Mức 2, Mức 3, Mức 4
    topicFocus: Optional[str] = None

class GenerateQuizResponse(BaseModel):
    success: bool
    sourceDoc: str
    subject: str
    selectedChapter: Optional[str] = "all"
    totalQuestions: int
    levelCounts: Dict[str, int]
    questions: List[ExtractedQuestion]
    message: str = "Đã tạo câu hỏi trắc nghiệm thành công."

class FeedbackRequest(BaseModel):
    query: str
    answer: str
    rating: str  # "up" or "down"
    feedbackText: Optional[str] = None

class EvaluationTestItem(BaseModel):
    question: str
    expectedAnswer: str
    ragAnswer: str
    matchedDoc: str
    precision: float
    faithfulness: float
    status: str

class EvaluationMetricsResponse(BaseModel):
    precisionAtK: float
    recallAtK: float
    mrrScore: float
    faithfulness: float
    answerRelevance: float
    totalQueries: int
    positiveFeedbacks: int
    benchmarkTests: List[EvaluationTestItem]
    comparisons: List[Dict[str, Any]]
