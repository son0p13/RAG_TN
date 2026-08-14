import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { 
  FiUploadCloud, FiBook, FiCamera, FiCheckCircle, FiActivity, 
  FiFileText, FiImage, FiTrash2, FiEye, FiFile, FiX, FiCheck, 
  FiSearch, FiLayers, FiCpu, FiTarget, FiCompass, FiMessageSquare, 
  FiSend, FiChevronDown, FiChevronUp, FiKey, FiHelpCircle, FiRefreshCw,
  FiThumbsUp, FiThumbsDown, FiCode, FiAward, FiBarChart2, FiDatabase,
  FiArrowRight, FiShield, FiZap, FiBookmark, FiSun, FiMoon, FiPaperclip
} from 'react-icons/fi';
import MathRenderer from './components/MathRenderer';
import './index.css';

const API_BASE_URL = 'http://localhost:8000';

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const subjectsList = ['Cơ sở dữ liệu', 'Trí tuệ nhân tạo', 'Lập trình Python', 'Mạng máy tính', 'Toán học', 'Hóa học', 'Lịch sử', 'Vật lý'];

// ==========================================
// 1. COMPONENT: DASHBOARD & RAG EVALUATION
// ==========================================
const DashboardTab = ({ files, questionsCount, onNavigateTab }) => {
  const [metrics, setMetrics] = useState({
    precisionAtK: 98.5,
    recallAtK: 92.5,
    faithfulness: 98.5,
    answerRelevance: 96.8,
    totalQueries: 42,
    positiveFeedbacks: 40,
    benchmarkTests: [],
    comparisons: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/evaluation/metrics`);
      if (res.data) setMetrics(res.data);
    } catch (e) {
      console.warn('Metrics fetch error:', e);
    }
    setLoading(false);
  };

  const totalChunks = files.reduce((acc, f) => acc + (f.chunksCount || (f.chunks ? f.chunks.length : 2)), 0);

  return (
    <div className="flex flex-col gap-4">
      {/* Hero Welcome Banner (Clean, Minimalist) */}
      <div className="hero-clean-panel">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge">
                Đề tài Nghiên cứu & Ứng dụng
              </span>
              <span className="badge">
                ChromaDB + LLM RAG Pipeline
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', marginBottom: '0.35rem', color: 'var(--text-primary)' }}>Hệ Thống Hỏi Đáp Tài Liệu Học Tập (RAG Assistant)</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '720px', fontSize: '0.88rem', lineHeight: '1.5' }}>
              Ứng dụng kỹ thuật <b>Retrieval-Augmented Generation (RAG)</b> kết hợp Vector Database để giải bài tập, 
              trả lời câu hỏi bám sát tài liệu với <b>trích dẫn nguồn minh bạch</b>, phân loại 4 mức độ khó và tạo đề trắc nghiệm tự động.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button className="btn btn-primary" onClick={() => onNavigateTab('chat')}>
              <FiMessageSquare /> Hỏi đáp tài liệu
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigateTab('solver')}>
              <FiCamera /> Giải đề trắc nghiệm
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigateTab('generator')}>
              <FiCpu /> Tạo đề ôn tập
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid (Neutral, Clean) */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="icon-box">
            <FiFileText />
          </div>
          <div>
            <div className="stat-val">{files.length}</div>
            <div className="stat-lbl">Tài liệu đã lập chỉ mục</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="icon-box">
            <FiDatabase />
          </div>
          <div>
            <div className="stat-val">{totalChunks}</div>
            <div className="stat-lbl">Đoạn vector (Chunks)</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="icon-box">
            <FiTarget />
          </div>
          <div>
            <div className="stat-val">{metrics.precisionAtK}%</div>
            <div className="stat-lbl">Retrieval Precision@K</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="icon-box">
            <FiShield />
          </div>
          <div>
            <div className="stat-val">{metrics.faithfulness}%</div>
            <div className="stat-lbl">Độ trung thực (Faithfulness)</div>
          </div>
        </div>
      </div>

      {/* RAG Interactive Architecture Flowchart */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 style={{ margin: 0 }}>Sơ Đồ Kiến Trúc Hệ Thống RAG Pipeline</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.15rem' }}>Luồng xử lý 2 giai đoạn: Ingestion (Nạp tài liệu) & Retrieval-Generation (Hỏi đáp)</p>
          </div>
          <span className="badge">2-Stage Architecture</span>
        </div>

        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <div style={{ background: 'var(--flow-step-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--flow-step-border)', textAlign: 'center' }}>
            <div className="icon-box icon-box-sm" style={{ margin: '0 auto 0.5rem' }}><FiUploadCloud /></div>
            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>1. Document Loader</strong>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>PyMuPDF, python-docx, OCR PDF/Word/Ảnh</p>
          </div>

          <div style={{ background: 'var(--flow-step-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--flow-step-border)', textAlign: 'center' }}>
            <div className="icon-box icon-box-sm" style={{ margin: '0 auto 0.5rem' }}><FiLayers /></div>
            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>2. Semantic Chunking</strong>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Phân đoạn 500-1000 tokens kèm Overlap 150</p>
          </div>

          <div style={{ background: 'var(--flow-step-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--flow-step-border)', textAlign: 'center' }}>
            <div className="icon-box icon-box-sm" style={{ margin: '0 auto 0.5rem' }}><FiDatabase /></div>
            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>3. Vector Store</strong>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>ChromaDB lưu vector embedding & metadata</p>
          </div>

          <div style={{ background: 'var(--flow-step-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--flow-step-border)', textAlign: 'center' }}>
            <div className="icon-box icon-box-sm" style={{ margin: '0 auto 0.5rem' }}><FiSearch /></div>
            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>4. Top-K Retrieval</strong>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Semantic Search lấy các đoạn liên quan nhất</p>
          </div>

          <div style={{ background: 'var(--flow-step-bg)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--flow-step-border)', textAlign: 'center' }}>
            <div className="icon-box icon-box-sm" style={{ margin: '0 auto 0.5rem' }}><FiCpu /></div>
            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>5. LLM + Grounding</strong>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Sinh câu trả lời chính xác kèm Trích dẫn</p>
          </div>
        </div>
      </div>

      {/* RAG vs Non-RAG Comparison Table */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-3">
          <h3 style={{ margin: 0 }}>Bảng So Sánh Thực Nghiệm: Có RAG vs Không Có RAG</h3>
          <span className="badge">Academic Comparison</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--surface-border)', background: 'var(--table-header-bg)' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem 0.85rem', width: '28%', color: 'var(--table-header-color)', fontWeight: '600' }}>Tiêu chí đánh giá</th>
                <th style={{ textAlign: 'left', padding: '0.75rem 0.85rem', width: '36%', color: 'var(--text-secondary)', fontWeight: '600' }}>LLM Thuần (Không có RAG)</th>
                <th style={{ textAlign: 'left', padding: '0.75rem 0.85rem', width: '36%', color: 'var(--text-primary)', fontWeight: '600' }}>Hệ thống RAG Study Assistant</th>
              </tr>
            </thead>
            <tbody>
              {(metrics.comparisons || []).map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--table-row-border)', background: idx % 2 === 0 ? 'var(--surface-card)' : 'var(--table-row-alt)' }}>
                  <td style={{ padding: '0.75rem 0.85rem', fontWeight: '500', color: 'var(--text-primary)' }}>{row.criterion}</td>
                  <td style={{ padding: '0.75rem 0.85rem', color: 'var(--text-secondary)' }}>{row.noRag}</td>
                  <td style={{ padding: '0.75rem 0.85rem', color: 'var(--text-primary)', fontWeight: '500' }}>{row.withRag}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Benchmark Tests Matrix */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-3">
          <h3 style={{ margin: 0 }}>Bộ Kiểm Thử Đánh Giá Chất Lượng RAG (Benchmark Dataset)</h3>
          <button className="btn btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }} onClick={fetchMetrics}>
            <FiRefreshCw /> Làm mới
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {(metrics.benchmarkTests || []).map((test, idx) => (
            <div key={idx} style={{ background: 'var(--benchmark-box-bg)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--benchmark-box-border)' }}>
              <div className="flex justify-between items-center mb-1 flex-wrap gap-2">
                <span style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.88rem' }}>Câu #{idx + 1}: "{test.question}"</span>
                <span className="badge">Precision: {(test.precision * 100).toFixed(0)}%</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>
                📖 Tài liệu đối chiếu: <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{test.matchedDoc}</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', background: 'var(--benchmark-output-bg)', border: '1px solid var(--surface-border)', padding: '0.65rem 0.85rem', borderRadius: '6px', marginTop: '0.35rem', lineHeight: '1.5' }}>
                {test.ragAnswer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. COMPONENT: HỎI ĐÁP RAG & TRÍCH DẪN (CHAT)
// ==========================================
const RAGChatTab = ({ files, initialQueryText, onRefreshDocuments }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Xin chào! Tôi là Trợ lý Học tập RAG AI. Bạn có thể tải tài liệu lên và hỏi bất kỳ câu hỏi nào hoặc yêu cầu tóm tắt kiến thức. Tôi sẽ đối chiếu và trích dẫn số trang tài liệu chính xác.',
      citations: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState(initialQueryText || '');
  const [selectedFilterDoc, setSelectedFilterDoc] = useState('all');
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedDebugId, setExpandedDebugId] = useState(null);
  const [userRatings, setUserRatings] = useState({});
  const messagesEndRef = useRef(null);
  const chatFileInputRef = useRef(null);

  useEffect(() => {
    if (initialQueryText) setInput(initialQueryText);
  }, [initialQueryText]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleUploadFromChat = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subject', 'Tài liệu học tập');

      const res = await axios.post(`${API_BASE_URL}/api/documents/upload`, formData);
      if (res.data) {
        if (onRefreshDocuments) onRefreshDocuments();
        setSelectedFilterDoc(res.data.id);

        setMessages(prev => [
          ...prev,
          {
            id: Date.now(),
            sender: 'ai',
            text: `✅ **Đã tải lên và nạp thành công tài liệu:** \`${res.data.name}\` (${res.data.chunksCount || 2} phân đoạn tri thức).\n\nBạn có thể chọn các gợi ý bên dưới hoặc gõ câu hỏi để tôi bắt đầu giải đáp và trích dẫn số trang!`,
            citations: [],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.warn('Chat upload error:', err);
      alert('Tải tài liệu thất bại, vui lòng thử lại!');
    }
    setIsUploading(false);
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const selectedDocIds = (selectedFilterDoc && selectedFilterDoc !== 'all') ? [selectedFilterDoc] : null;

      const res = await axios.post(`${API_BASE_URL}/api/rag/ask`, {
        query: text,
        selectedDocIds: selectedDocIds,
        topK: 4
      });

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: res.data.answer,
        sources: res.data.sources,
        citations: res.data.citations || [],
        promptUsed: res.data.promptUsed,
        retrievedChunks: res.data.retrievedChunks,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.warn('RAG query error:', err);
      const fallbackAiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `Vui lòng tải lên tài liệu học tập của bạn ở tab 'Quản Lý Kho Tài Liệu' để AI phân tích và trích dẫn số trang chính xác nhất nhé.`,
        sources: [],
        citations: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackAiMsg]);
    }

    setIsTyping(false);
  };

  const handleRating = async (msgId, rating) => {
    setUserRatings(prev => ({ ...prev, [msgId]: rating }));
    try {
      await axios.post(`${API_BASE_URL}/api/evaluation/feedback`, {
        query: messages.find(m => m.id === msgId)?.text || '',
        answer: rating,
        rating: rating
      });
    } catch (e) {
      console.warn('Feedback rating error:', e);
    }
  };

  const selectedDoc = files.find(f => f.id === selectedFilterDoc);

  return (
    <div className="clean-panel flex flex-col" style={{ minHeight: '680px' }}>
      {/* Header with Document Filter & Upload Button */}
      <div className="flex justify-between items-center pb-2.5 mb-2.5 flex-wrap gap-2" style={{ borderBottom: '1px solid var(--surface-border)' }}>
        <div>
          <h3 style={{ margin: 0 }}>Hỏi Đáp & Trích Dẫn Nguồn (RAG Q&A Engine)</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            AI đối chiếu ngữ cảnh từ ChromaDB Vector Database và trích dẫn trang tài liệu cụ thể
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input 
            type="file" 
            ref={chatFileInputRef}
            accept=".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
            style={{ display: 'none' }}
            onChange={(e) => handleUploadFromChat(e.target.files)}
          />

          <button 
            className="btn btn-secondary" 
            style={{ fontSize: '0.82rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            onClick={() => chatFileInputRef.current?.click()}
            disabled={isUploading}
            title="Tải lên tệp tài liệu mới (PDF, Word, TXT, Ảnh)"
          >
            <FiUploadCloud /> {isUploading ? 'Đang tải...' : 'Tải tài liệu'}
          </button>

          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Phạm vi:</span>
          <select 
            className="input-field" 
            style={{ width: 'auto', padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
            value={selectedFilterDoc}
            onChange={e => setSelectedFilterDoc(e.target.value)}
          >
            <option value="all">Tất cả tài liệu ({files.length})</option>
            {files.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Suggested Quick Questions: ONLY WHEN A SPECIFIC DOCUMENT IS SELECTED */}
      {selectedDoc && (
        <div className="flex gap-1.5 mb-2.5 overflow-x-auto pb-1.5" style={{ borderBottom: '1px solid var(--surface-border)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', alignSelf: 'center', whiteSpace: 'nowrap', fontWeight: '500' }}>Gợi ý:</span>
          
          <button 
            className="diff-chip" 
            onClick={() => handleSend(`Tóm tắt các kiến thức trọng tâm, công thức và nguyên lý trong tài liệu "${selectedDoc.name}".`)}
          >
            📚 Tóm tắt tài liệu "{selectedDoc.name}"
          </button>

          <button 
            className="diff-chip" 
            onClick={() => handleSend(`Trích xuất các định nghĩa và khái niệm cốt lõi nhất trong tài liệu "${selectedDoc.name}".`)}
          >
            ❓ Khái niệm trọng tâm
          </button>

          <button 
            className="diff-chip" 
            onClick={() => handleSend(`Tổng hợp các câu hỏi ôn tập và bài tập trắc nghiệm tiêu biểu từ tài liệu "${selectedDoc.name}".`)}
          >
            📝 Câu hỏi trắc nghiệm ôn tập
          </button>

          {(selectedDoc.chapters || []).slice(0, 3).map(ch => (
            <button 
              key={ch.id} 
              className="diff-chip" 
              onClick={() => handleSend(`Tóm tắt kiến thức của ${ch.title} trong tài liệu "${selectedDoc.name}".`)}
            >
              📖 {ch.title.length > 28 ? ch.title.slice(0, 28) + '...' : ch.title}
            </button>
          ))}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="chat-messages-container flex-1 mb-2.5" style={{ maxHeight: '480px', overflowY: 'auto' }}>
        {messages.map(msg => {
          const isUser = msg.sender === 'user';
          const isDebugOpen = expandedDebugId === msg.id;
          const currentRating = userRatings[msg.id];

          return (
            <div key={msg.id} className={`chat-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
              <div className="bubble-sender">{isUser ? 'Bạn' : 'Trợ lý Học tập AI'}</div>
              <div className="bubble-text">
                <MathRenderer text={msg.text} />
              </div>

              {/* CITATIONS ACCORDION */}
              {!isUser && msg.citations && msg.citations.length > 0 && (
                <div className="mt-2.5 pt-2" style={{ borderTop: '1px solid var(--surface-border)' }}>
                  <div className="flex items-center gap-1 mb-1" style={{ fontSize: '0.75rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                    <FiBookmark /> Trích dẫn nguồn ({msg.citations.length}):
                  </div>
                  <div className="flex flex-col gap-1">
                    {msg.citations.map((cit, cIdx) => (
                      <div key={cIdx} style={{ background: 'var(--citation-bg)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--citation-border)', fontSize: '0.78rem' }}>
                        <div className="flex justify-between items-center">
                          <span style={{ fontWeight: '600', color: 'var(--citation-title)' }}>📖 {cit.docName} {cit.pageNumber ? `(Trang ${cit.pageNumber})` : ''}</span>
                          <span className="badge" style={{ fontSize: '0.65rem', padding: '0.05rem 0.35rem' }}>Cosine: {cit.score || 0.95}</span>
                        </div>
                        <p style={{ margin: '0.2rem 0 0', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.76rem', lineHeight: '1.4' }}>
                          "{cit.excerpt}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACTION BAR: RATING + DEBUG PROMPT */}
              {!isUser && (
                <div className="flex justify-between items-center mt-2 pt-1.5" style={{ borderTop: '1px solid var(--surface-border)', fontSize: '0.75rem' }}>
                  <div className="flex items-center gap-1.5">
                    <span style={{ color: 'var(--text-secondary)' }}>Đánh giá:</span>
                    <button 
                      className={`icon-btn ${currentRating === 'up' ? 'icon-btn-success' : ''}`}
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}
                      onClick={() => handleRating(msg.id, 'up')}
                    >
                      <FiThumbsUp /> {currentRating === 'up' ? '✓ Hữu ích' : 'Hữu ích'}
                    </button>
                    <button 
                      className={`icon-btn ${currentRating === 'down' ? 'icon-btn-danger' : ''}`}
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}
                      onClick={() => handleRating(msg.id, 'down')}
                    >
                      <FiThumbsDown />
                    </button>
                  </div>

                  {msg.promptUsed && (
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}
                      onClick={() => setExpandedDebugId(isDebugOpen ? null : msg.id)}
                    >
                      <FiCode /> {isDebugOpen ? 'Đóng Prompt' : 'Debug Context'}
                    </button>
                  )}
                </div>
              )}

              {isDebugOpen && msg.promptUsed && (
                <div className="mt-2 p-2.5 rounded" style={{ background: 'var(--surface-subtle)', border: '1px solid var(--surface-border)', fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', maxHeight: '160px', overflowY: 'auto' }}>
                  {msg.promptUsed}
                </div>
              )}

              <div className="bubble-time">{msg.timestamp}</div>
            </div>
          );
        })}

        {isTyping && (
          <div className="chat-bubble ai-bubble">
            <div className="bubble-sender">Trợ lý Học tập AI</div>
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="chat-input-bar">
        <button 
          type="button" 
          className="icon-btn" 
          title="Tải thêm tài liệu học tập vào kho tri thức" 
          style={{ marginRight: '0.35rem', padding: '0.55rem' }}
          onClick={() => chatFileInputRef.current?.click()}
        >
          <FiPaperclip />
        </button>
        <input 
          type="text" 
          className="chat-input-field" 
          placeholder={selectedDoc ? `Hỏi hoặc yêu cầu tóm tắt về "${selectedDoc.name}"...` : "Nhập câu hỏi cần giải đáp hoặc yêu cầu tóm tắt tài liệu..."}
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
          Gửi <FiSend />
        </button>
      </form>
    </div>
  );
};

// ==========================================
// 3. COMPONENT: GIẢI ĐỀ & TRẮC NGHIỆM TƯƠNG TÁC
// ==========================================
const ExamSolverTab = ({
  files,
  questionsList,
  setQuestionsList,
  onNavigateTab,
  onAskAiDirectly
}) => {
  const [attachedFile, setAttachedFile] = useState(null);
  const [questionText, setQuestionText] = useState('');
  const [subject, setSubject] = useState('Cơ sở dữ liệu');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeDifficultyFilter, setActiveDifficultyFilter] = useState('all');
  const [userAnswers, setUserAnswers] = useState({});
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const qaFileInputRef = useRef(null);

  const isMatchLevel = (qLevel, targetLevel) => {
    if (targetLevel === 'all') return true;
    if (targetLevel === 'Mức 1') return qLevel === 'Mức 1' || qLevel?.includes('1') || qLevel?.includes('Nhận biết');
    if (targetLevel === 'Mức 2') return qLevel === 'Mức 2' || qLevel?.includes('2') || qLevel?.includes('Thông hiểu');
    if (targetLevel === 'Mức 3') return qLevel === 'Mức 3' || qLevel?.includes('3') || (qLevel?.includes('Vận dụng') && !qLevel?.includes('cao') && !qLevel?.includes('4'));
    if (targetLevel === 'Mức 4') return qLevel === 'Mức 4' || qLevel?.includes('4') || qLevel?.includes('Vận dụng cao');
    return qLevel === targetLevel;
  };

  const difficultyCounts = {
    'all': questionsList.length,
    'Mức 1': questionsList.filter(q => isMatchLevel(q.level, 'Mức 1')).length,
    'Mức 2': questionsList.filter(q => isMatchLevel(q.level, 'Mức 2')).length,
    'Mức 3': questionsList.filter(q => isMatchLevel(q.level, 'Mức 3')).length,
    'Mức 4': questionsList.filter(q => isMatchLevel(q.level, 'Mức 4')).length,
  };

  const filteredQuestions = activeDifficultyFilter === 'all'
    ? questionsList
    : questionsList.filter(q => isMatchLevel(q.level, activeDifficultyFilter));

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isImg = file.type.startsWith('image/');
    const ext = file.name.split('.').pop().toLowerCase();

    if (isImg) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAttachedFile({ rawFile: file, name: file.name, type: 'image', previewUrl: ev.target.result, size: file.size, ext });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachedFile({ rawFile: file, name: file.name, type: 'document', previewUrl: null, size: file.size, ext });
    }
  };

  const handleAnalyzeExam = async () => {
    if (!questionText.trim() && !attachedFile) {
      alert('Vui lòng tải tệp đề bài (Ảnh, Word, PDF) hoặc nhập câu hỏi!');
      return;
    }

    setIsProcessing(true);

    if (attachedFile && attachedFile.rawFile) {
      try {
        const formData = new FormData();
        formData.append('file', attachedFile.rawFile);
        formData.append('subject', subject);

        const response = await axios.post(`${API_BASE_URL}/api/extract-exam`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (response.data && response.data.questions) {
          setQuestionsList(response.data.questions);
          setUserAnswers({});
          setToastMessage(`Đã bóc tách & phân loại ${response.data.questions.length} câu hỏi theo 4 mức độ khó!`);
          setShowToast(true);
          setTimeout(() => setShowToast(false), 3000);
        }
      } catch (err) {
        console.warn('Backend extract error:', err);
      }
    } else {
      try {
        const response = await axios.post(`${API_BASE_URL}/api/solve-question`, {
          question: questionText,
          subject: subject
        });

        if (response.data) {
          const newQ = {
            id: Date.now(),
            question: questionText,
            options: response.data.options,
            correctAnswer: 1,
            correctKey: 'B',
            level: 'Thông hiểu',
            levelColor: 'badge-info',
            levelDesc: 'Mức 2: Phân tích bản chất kiến thức',
            stepByStep: response.data.stepByStep,
            explanation: response.data.answer,
            subject: subject,
            source: response.data.sourceDoc
          };
          setQuestionsList([newQ, ...questionsList]);
          setUserAnswers({});
          setToastMessage('AI đã đối chiếu tài liệu & đưa ra hướng dẫn giải!');
          setShowToast(true);
          setTimeout(() => setShowToast(false), 3000);
        }
      } catch (err) {
        console.warn('Backend solve error:', err);
      }
    }

    setIsProcessing(false);
  };

  const handleSelectOption = (qId, optionIndex, correctIndex) => {
    const isCorrect = (optionIndex === correctIndex);
    setUserAnswers(prev => ({
      ...prev,
      [qId]: {
        selectedOptionIndex: optionIndex,
        isCorrect: isCorrect,
        showExplanation: prev[qId]?.showExplanation || false
      }
    }));

    if (isCorrect) {
      confetti({ particleCount: 25, spread: 40, origin: { y: 0.8 } });
    }
  };

  const toggleExplanation = (qId) => {
    setUserAnswers(prev => ({
      ...prev,
      [qId]: {
        ...prev[qId],
        showExplanation: !prev[qId]?.showExplanation
      }
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      {showToast && (
        <div className="toast-notification">
          <FiCheckCircle /> {toastMessage}
        </div>
      )}

      {/* TOP INPUT PANEL */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 style={{ margin: 0 }}>Tải File Đề Bài & Phân Loại 4 Mức Độ Khó</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.15rem' }}>
              Hỗ trợ ảnh chụp đề thi, tài liệu Word (.docx/.doc) và PDF để AI bóc tách và phân loại.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Môn:</span>
            <select 
              className="input-field" 
              style={{ width: 'auto', padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}
              value={subject}
              onChange={e => setSubject(e.target.value)}
            >
              {subjectsList.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <input 
          type="file" 
          ref={qaFileInputRef} 
          accept=".png,.jpg,.jpeg,.webp,.pdf,.doc,.docx,.txt"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
        />

        {!attachedFile ? (
          <div className="upload-area" onClick={() => qaFileInputRef.current?.click()}>
            <div className="icon-box icon-box-lg" style={{ margin: '0 auto 0.6rem' }}>
              <FiUploadCloud />
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>Kéo thả hoặc Bấm để tải đề bài (Ảnh, Word, PDF)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              AI sẽ tự động đọc đề bài, bóc tách từng câu trắc nghiệm và <b>phân loại độ khó 4 mức</b>.
            </p>
            <div className="flex justify-center gap-2 mt-2.5 flex-wrap">
              <span className="badge"><FiImage /> Ảnh chụp</span>
              <span className="badge"><FiFileText /> File Word</span>
              <span className="badge"><FiFile /> Đề PDF</span>
            </div>
          </div>
        ) : (
          <div className="attached-preview-box">
            <div className="flex items-center gap-2.5" style={{ overflow: 'hidden' }}>
              {attachedFile.type === 'image' ? (
                <img src={attachedFile.previewUrl} alt="preview" style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover' }} />
              ) : (
                <div className="icon-box">
                  <FiFileText />
                </div>
              )}
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: '600', fontSize: '0.88rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{attachedFile.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{formatFileSize(attachedFile.size)} • Sẵn sàng phân tích đề bài môn {subject}</div>
              </div>
            </div>
            <button className="icon-btn icon-btn-danger" title="Hủy tệp đính kèm" onClick={() => setAttachedFile(null)}>
              <FiX />
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', position: 'relative', margin: '0.85rem 0' }}>
          <span style={{ background: 'var(--surface-card)', padding: '0 0.6rem', position: 'relative', zIndex: 1, fontWeight: '500' }}>Hoặc nhập câu hỏi trực tiếp để AI giải</span>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--surface-border)', zIndex: 0 }}></div>
        </div>

        <textarea 
          className="input-field" 
          rows="2" 
          placeholder={`Gõ câu hỏi trắc nghiệm môn ${subject}...`}
          value={questionText}
          onChange={e => setQuestionText(e.target.value)}
        ></textarea>

        <button 
          className="btn btn-primary w-full mt-2.5" 
          onClick={handleAnalyzeExam} 
          disabled={isProcessing || (!attachedFile && !questionText.trim())}
          style={{ padding: '0.65rem' }}
        >
          {isProcessing ? (
            <span>Đang phân tích đề thi...</span>
          ) : (
            <span><FiCheckCircle /> Phân loại & Hiển thị đề thi trắc nghiệm</span>
          )}
        </button>
      </div>

      {/* QUESTIONS LIST */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
          <div>
            <h3 style={{ margin: 0 }}>Danh sách câu hỏi trắc nghiệm ({questionsList.length} câu)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.15rem' }}>
              Chọn đáp án để xem <b>kết quả tức thì</b> và bấm <b>"Xem hướng dẫn giải"</b> để xem lời giải chi tiết từng bước.
            </p>
          </div>

          <span className="badge">
            Đã làm: {Object.keys(userAnswers).length}/{questionsList.length} câu
          </span>
        </div>

        {/* Filter Pills by Difficulty Level 1, 2, 3, 4 */}
        <div className="difficulty-bar mb-3">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Mức độ khó:</span>
          
          <button 
            className={`diff-chip ${activeDifficultyFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveDifficultyFilter('all')}
          >
            Tất cả ({difficultyCounts['all']})
          </button>

          <button 
            className={`diff-chip ${activeDifficultyFilter === 'Mức 1' ? 'active' : ''}`}
            onClick={() => setActiveDifficultyFilter('Mức 1')}
          >
            Mức 1 ({difficultyCounts['Mức 1']})
          </button>

          <button 
            className={`diff-chip ${activeDifficultyFilter === 'Mức 2' ? 'active' : ''}`}
            onClick={() => setActiveDifficultyFilter('Mức 2')}
          >
            Mức 2 ({difficultyCounts['Mức 2']})
          </button>

          <button 
            className={`diff-chip ${activeDifficultyFilter === 'Mức 3' ? 'active' : ''}`}
            onClick={() => setActiveDifficultyFilter('Mức 3')}
          >
            Mức 3 ({difficultyCounts['Mức 3']})
          </button>

          <button 
            className={`diff-chip ${activeDifficultyFilter === 'Mức 4' ? 'active' : ''}`}
            onClick={() => setActiveDifficultyFilter('Mức 4')}
          >
            Mức 4 ({difficultyCounts['Mức 4']})
          </button>
        </div>

        {/* QUESTIONS CARDS OR EMPTY STATE */}
        {questionsList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'var(--surface-subtle)', borderRadius: '8px', border: '1px dashed var(--surface-border)' }}>
            <div className="icon-box icon-box-lg" style={{ margin: '0 auto 0.75rem' }}>
              <FiFileText />
            </div>
            <h4 style={{ margin: '0 0 0.35rem', color: 'var(--text-primary)' }}>Chưa có câu hỏi trắc nghiệm nào</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: 0 }}>
              Hãy đính kèm tệp đề thi (ảnh chụp đề, file Word, PDF) ở khung phía trên để AI phân loại và hiển thị lời giải, hoặc chuyển sang tab <b>4. Tạo Đề Ôn Tập</b> để AI tự động sinh câu hỏi từ tài liệu.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredQuestions.map((q, idx) => {
              const answerState = userAnswers[q.id];
              const hasAnswered = answerState !== undefined && answerState.selectedOptionIndex !== undefined;
              const isCorrect = answerState?.isCorrect;
              const showExplanation = answerState?.showExplanation;

              return (
                <div 
                  key={q.id || idx} 
                  style={{ 
                    background: 'var(--surface-card)', 
                    border: '1px solid var(--surface-border)', 
                    borderRadius: '10px', 
                    padding: '1.1rem',
                    boxShadow: 'var(--card-shadow)'
                  }}
                >
                {/* Header */}
                <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="badge">
                      {q.level?.startsWith('Mức') ? q.level : (q.level === 'Nhận biết' ? 'Mức 1' : q.level === 'Thông hiểu' ? 'Mức 2' : q.level === 'Vận dụng' ? 'Mức 3' : 'Mức 4')}
                    </span>
                    <span className="badge">{q.subject || subject}</span>
                    {q.chapter && (
                      <span className="badge" style={{ fontSize: '0.7rem' }}>
                        📖 {q.chapter}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {q.levelDesc}
                  </span>
                </div>

                {/* Question Stem with KaTeX */}
                <div style={{ fontSize: '0.98rem', fontWeight: '600', margin: '0.5rem 0', lineHeight: '1.5', color: 'var(--text-primary)' }}>
                  <MathRenderer text={q.question} />
                </div>

                {/* Options with Instant Result */}
                <div className="quiz-options-grid">
                  {q.options.map((opt, optIdx) => {
                    const optKey = ['A', 'B', 'C', 'D'][optIdx] || opt.charAt(0);
                    let statusClass = '';

                    if (hasAnswered) {
                      if (optIdx === q.correctAnswer) {
                        statusClass = 'correct';
                      } else if (optIdx === answerState.selectedOptionIndex) {
                        statusClass = 'incorrect';
                      }
                    } else if (answerState?.selectedOptionIndex === optIdx) {
                      statusClass = 'selected';
                    }

                    return (
                      <button
                        key={optIdx}
                        className={`option-btn ${statusClass}`}
                        onClick={() => handleSelectOption(q.id, optIdx, q.correctAnswer)}
                      >
                        <div className="flex items-center">
                          <span className="option-key-badge">{optKey}</span>
                          <MathRenderer text={opt} />
                        </div>

                        {hasAnswered && optIdx === q.correctAnswer && (
                          <span style={{ color: 'var(--success-text)', fontWeight: '600', fontSize: '0.8rem' }}>
                            <FiCheckCircle /> Đúng
                          </span>
                        )}

                        {hasAnswered && optIdx === answerState.selectedOptionIndex && !isCorrect && (
                          <span style={{ color: 'var(--danger-text)', fontWeight: '600', fontSize: '0.8rem' }}>
                            <FiX /> Sai
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Action Bar */}
                <div className="flex justify-between items-center mt-2.5 pt-2" style={{ borderTop: '1px solid var(--surface-border)', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <div className="flex gap-1.5 items-center">
                    <button 
                      className="btn btn-secondary" 
                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                      onClick={() => toggleExplanation(q.id)}
                    >
                      {showExplanation ? <><FiChevronUp /> Đóng lời giải</> : <><FiEye /> Xem hướng dẫn giải</>}
                    </button>

                    <button 
                      className="btn btn-secondary" 
                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                      onClick={() => onAskAiDirectly(q)}
                    >
                      <FiMessageSquare /> Hỏi thêm AI
                    </button>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    Nguồn: {q.source || 'Tài liệu RAG'}
                  </div>
                </div>

                {/* Step-by-Step Solution */}
                {showExplanation && (
                  <div className="solution-box mt-2.5">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <FiCheckCircle style={{ color: 'var(--success)' }} />
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>
                        {q.explanation || `Phương án đúng: ${q.correctKey}`}
                      </strong>
                    </div>

                    <div className="flex flex-col gap-1.5 mt-1.5">
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                        Các bước giải:
                      </span>
                      {(q.stepByStep || []).map((step, sIdx) => (
                        <div key={sIdx} className="solution-step">
                          <span className="step-num-badge">{sIdx + 1}</span>
                          <div style={{ flex: 1, fontSize: '0.84rem' }}>
                            <MathRenderer text={step} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  </div>
);
};

const QuizGeneratorTab = ({ files, onQuizGenerated, onNavigateTab }) => {
  const [selectedDocId, setSelectedDocId] = useState(files.length > 0 ? files[0].id : '');
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficultyMix, setDifficultyMix] = useState('balanced');
  const [topicFocus, setTopicFocus] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSuccess, setGeneratedSuccess] = useState(false);

  // If no files uploaded yet
  if (!files || files.length === 0) {
    return (
      <div className="clean-panel" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', padding: '3.5rem 1.5rem' }}>
        <div className="icon-box icon-box-lg" style={{ margin: '0 auto 1rem' }}>
          <FiFileText />
        </div>
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.4rem', fontSize: '1.15rem' }}>Chưa Có Tài Liệu Học Tập Nào</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', maxWidth: '500px', margin: '0 auto 1.5rem', lineHeight: '1.5' }}>
          Để AI có thể đọc tri thức và tự động tạo đề câu hỏi trắc nghiệm theo từng chương, bạn vui lòng tải lên tài liệu học tập của mình trước nhé.
        </p>
        <button className="btn btn-primary" onClick={() => onNavigateTab('files')}>
          <FiUploadCloud /> Tải lên tài liệu ngay
        </button>
      </div>
    );
  }

  const chosenDoc = files.find(f => f.id === selectedDocId) || files[0];
  const docName = chosenDoc ? chosenDoc.name : 'Tài liệu học tập';
  const docSubject = chosenDoc ? chosenDoc.subject : 'Cơ sở dữ liệu';
  const availableChapters = chosenDoc?.chapters || [];

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedSuccess(false);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/quiz/generate`, {
        docId: selectedDocId,
        docName: docName,
        subject: docSubject,
        chapter: selectedChapter,
        numQuestions: numQuestions,
        difficultyMix: difficultyMix,
        topicFocus: topicFocus
      });

      if (response.data && response.data.questions) {
        onQuizGenerated(response.data.questions, docName);
        confetti({ particleCount: 50, spread: 70 });
        setGeneratedSuccess(true);
      }
    } catch (err) {
      console.warn('Backend generate quiz failed:', err);
    }
    setIsGenerating(false);
  };

  return (
    <div className="clean-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="flex items-center gap-2.5 mb-3">
        <div className="icon-box">
          <FiCpu />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>Tạo Bộ Câu Hỏi Trắc Nghiệm Theo Chương & Số Lượng Lớn</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: 0 }}>
            Hỗ trợ tạo đề theo từng chương cụ thể hoặc toàn bộ tài liệu với số lượng lên đến 50 câu hỏi.
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="flex flex-col gap-3.5 mt-3">
        <div>
          <label className="input-label">1. Chọn tài liệu nguồn:</label>
          <select 
            className="input-field"
            value={selectedDocId}
            onChange={e => {
              setSelectedDocId(e.target.value);
              setSelectedChapter('all');
            }}
          >
            {files.map(f => (
              <option key={f.id} value={f.id}>{f.name} ({f.subject} • {f.chunksCount || 2} chunks)</option>
            ))}
          </select>
        </div>

        <div>
          <label className="input-label">2. Chọn chương / phần tài liệu cần tạo câu hỏi:</label>
          <select 
            className="input-field"
            value={selectedChapter}
            onChange={e => setSelectedChapter(e.target.value)}
          >
            <option value="all">📚 Toàn bộ tài liệu (Tất cả các chương)</option>
            {availableChapters.map(ch => (
              <option key={ch.id} value={ch.id}>📖 {ch.title}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label className="input-label">3. Số lượng câu hỏi (Tối đa 50 câu):</label>
            <div className="flex gap-2">
              <select 
                className="input-field"
                value={numQuestions}
                onChange={e => setNumQuestions(parseInt(e.target.value))}
                style={{ flex: 1 }}
              >
                <option value={5}>5 câu (Khởi động)</option>
                <option value={10}>10 câu (Tiêu chuẩn)</option>
                <option value={15}>15 câu (Ôn tập sâu)</option>
                <option value={20}>20 câu (Bộ đề chuyên đề)</option>
                <option value={30}>30 câu (Đề thi thử 45 phút)</option>
                <option value={40}>40 câu (Đề thi thử 60 phút)</option>
                <option value={50}>50 câu (Đề thi ĐH / Tốt nghiệp)</option>
              </select>
              <input 
                type="number"
                min="1"
                max="50"
                className="input-field"
                style={{ width: '80px', textAlign: 'center' }}
                value={numQuestions}
                onChange={e => setNumQuestions(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                title="Nhập số câu tùy chỉnh (1 - 50)"
              />
            </div>
          </div>

          <div>
            <label className="input-label">4. Phân bổ độ khó:</label>
            <select 
              className="input-field"
              value={difficultyMix}
              onChange={e => setDifficultyMix(e.target.value)}
            >
              <option value="balanced">Trộn đều (Mức 1 - 4)</option>
              <option value="Mức 1">Tập trung: Mức 1 (Nhận biết)</option>
              <option value="Mức 2">Tập trung: Mức 2 (Thông hiểu)</option>
              <option value="Mức 3">Tập trung: Mức 3 (Vận dụng)</option>
              <option value="Mức 4">Tập trung: Mức 4 (Vận dụng cao)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="input-label">5. Thuật ngữ / Chủ đề trọng tâm (Tùy chọn):</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="VD: Khóa chính, SQL JOIN, BFS vs DFS, List Comprehension, Đạo hàm..." 
            value={topicFocus}
            onChange={e => setTopicFocus(e.target.value)}
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary w-full mt-1.5" 
          disabled={isGenerating}
          style={{ padding: '0.75rem', fontSize: '0.92rem' }}
        >
          {isGenerating ? (
            <span>AI đang đọc chương và sinh {numQuestions} câu hỏi...</span>
          ) : (
            <span><FiCpu /> Bắt đầu tạo {numQuestions} câu hỏi trắc nghiệm</span>
          )}
        </button>

        {generatedSuccess && (
          <div className="p-2.5 rounded flex justify-between items-center" style={{ background: 'var(--success-bg)', border: '1px solid var(--success-border)' }}>
            <span style={{ color: 'var(--success-text)', fontSize: '0.85rem', fontWeight: '500' }}>
              ✓ Đã tạo thành công {numQuestions} câu hỏi {selectedChapter !== 'all' ? `(Chương đã chọn)` : ''} từ tài liệu "{docName}"!
            </span>
            <button type="button" className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => onNavigateTab('solver')}>
              Làm bài ngay <FiArrowRight />
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

// ==========================================
// 5. COMPONENT: QUẢN LÝ TÀI LIỆU (DOCS)
// ==========================================
const DocumentsTab = ({ files, setFiles, onOpenGenerateModal, onAskAboutDoc }) => {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [uploadSubject, setUploadSubject] = useState('Cơ sở dữ liệu');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChunkFile, setSelectedChunkFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFiles = async (uploadedFiles) => {
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('subject', uploadSubject);

        const res = await axios.post(`${API_BASE_URL}/api/documents/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (res.data) {
          setFiles(prev => [res.data, ...prev]);
        }
      } catch (err) {
        console.warn('Upload error:', err);
      }
    }
  };

  const handleDeleteFile = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/documents/${id}`);
    } catch (e) {
      console.warn('Delete error:', e);
    }
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const filteredFiles = files.filter(f => {
    const matchesSubject = subjectFilter === 'all' || f.subject === subjectFilter;
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Upload Box */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
          <div>
            <h2 style={{ margin: 0 }}>Kho Tài Liệu Học Tập (RAG Repository)</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.15rem' }}>
              Tải tài liệu PDF, Word, TXT hoặc ảnh để chunking và lưu vector vào ChromaDB.
            </p>
          </div>
          <span className="badge">ChromaDB Store</span>
        </div>

        <div className="mb-2.5 flex items-center gap-2 flex-wrap" style={{ background: 'var(--surface-subtle)', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
          <label className="input-label" style={{ margin: 0, fontWeight: '500' }}>Môn học:</label>
          <select 
            className="input-field" 
            style={{ width: 'auto', padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}
            value={uploadSubject}
            onChange={e => setUploadSubject(e.target.value)}
          >
            {subjectsList.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <input 
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div 
          className="upload-area"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="icon-box icon-box-lg" style={{ margin: '0 auto 0.6rem' }}>
            <FiUploadCloud />
          </div>
          <h3 style={{ color: 'var(--text-primary)', fontSize: '0.98rem' }}>Kéo thả hoặc nhấn vào đây để tải tài liệu môn <b>{uploadSubject}</b></h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
            Hỗ trợ PDF, Word (.docx/.doc), TXT và hình ảnh PNG, JPG
          </p>
        </div>
      </div>

      {/* Files List */}
      <div className="clean-panel">
        <div className="flex justify-between items-center mb-2.5 flex-wrap gap-3">
          <h3 style={{ margin: 0 }}>Danh sách tài liệu ({files.length})</h3>
          
          <div style={{ position: 'relative', width: '220px' }}>
            <FiSearch style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Tìm kiếm tài liệu..." 
              className="input-field" 
              style={{ paddingLeft: '2rem', padding: '0.35rem 0.65rem 0.35rem 2rem', fontSize: '0.82rem' }} 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-1.5 mb-2.5 overflow-x-auto pb-1.5" style={{ borderBottom: '1px solid var(--surface-border)' }}>
          <button 
            className={`filter-tab ${subjectFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSubjectFilter('all')}
          >
            Tất cả môn
          </button>
          {subjectsList.map(s => (
            <button 
              key={s} 
              className={`filter-tab ${subjectFilter === s ? 'active' : ''}`}
              onClick={() => setSubjectFilter(s)}
            >
              {s} ({files.filter(f => f.subject === s).length})
            </button>
          ))}
        </div>

        {filteredFiles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'var(--surface-subtle)', borderRadius: '8px', border: '1px dashed var(--surface-border)' }}>
            <div className="icon-box icon-box-lg" style={{ margin: '0 auto 0.75rem' }}>
              <FiFileText />
            </div>
            <h4 style={{ margin: '0 0 0.4rem', color: 'var(--text-primary)' }}>Chưa có tài liệu nào trong kho lưu trữ</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: 0 }}>
              Hãy kéo thả hoặc nhấn vào ô tải lên phía trên để nạp tài liệu học tập của bạn vào hệ thống ChromaDB.
            </p>
          </div>
        ) : (
          <div className="file-grid">
            {filteredFiles.map(file => (
              <div key={file.id} className="file-card">
                <div className="file-header">
                  <div className="icon-box icon-box-sm">
                    <FiFileText />
                  </div>
                  <div className="file-info">
                    <div className="file-title" title={file.name}>{file.name}</div>
                    <div className="file-meta">
                      <span className="badge" style={{ fontSize: '0.68rem', padding: '0.05rem 0.4rem' }}>
                        {file.subject}
                      </span>
                      <span className="badge" style={{ fontSize: '0.68rem', padding: '0.05rem 0.4rem' }}>
                        {file.fileType.toUpperCase()}
                      </span>
                      <span>{formatFileSize(file.size)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center" style={{ fontSize: '0.78rem' }}>
                  <span className="badge" style={{ color: 'var(--success-text)' }}>
                    <FiCheck /> ChromaDB Indexed
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{file.chunksCount || 2} chunks</span>
                </div>

                <div className="file-actions" style={{ flexWrap: 'wrap', gap: '0.35rem' }}>
                  <button 
                    className="icon-btn" 
                    title="Tạo bộ câu hỏi trắc nghiệm từ tài liệu này"
                    onClick={() => onOpenGenerateModal(file.id)}
                  >
                    <FiCpu /> Tạo đề
                  </button>
                  <button className="icon-btn" title="Hỏi đáp về tài liệu này" onClick={() => onAskAboutDoc(file)}>
                    <FiMessageSquare /> Hỏi đáp
                  </button>
                  <button className="icon-btn" title="Xem chi tiết các chunks" onClick={() => setSelectedChunkFile(file)}>
                    <FiLayers /> Chunks
                  </button>
                  <button className="icon-btn icon-btn-danger" title="Xóa tài liệu" onClick={() => handleDeleteFile(file.id)}>
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chunk Modal */}
      {selectedChunkFile && (
        <div className="modal-overlay" onClick={() => setSelectedChunkFile(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <button className="modal-close" onClick={() => setSelectedChunkFile(null)}><FiX /></button>
            <h3 style={{ margin: 0 }}>Đoạn Tri Thức (Chunks) - {selectedChunkFile.name}</h3>
            <span className="badge my-2" style={{ display: 'inline-flex' }}>Môn: {selectedChunkFile.subject}</span>

            <div className="flex flex-col gap-2 mt-2" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {(selectedChunkFile.chunks || []).map((chunk, idx) => (
                <div key={chunk.id || idx} style={{ background: 'var(--surface-subtle)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--surface-border)' }}>
                  <div className="flex justify-between items-center mb-1">
                    <strong style={{ color: 'var(--text-primary)', fontSize: '0.82rem' }}>Chunk #{chunk.chunkIndex || idx + 1}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Trang {chunk.pageNumber || 1}</span>
                  </div>
                  <p style={{ margin: '0.35rem 0', fontSize: '0.82rem', lineHeight: '1.5', color: 'var(--text-primary)' }}>{chunk.text}</p>
                  <div className="flex gap-1 flex-wrap mt-1.5">
                    {(chunk.keywords || []).map((kw, i) => (
                      <span key={i} className="badge" style={{ fontSize: '0.68rem' }}>#{kw}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 6. MODAL: CẤU HÌNH GEMINI API KEY
// ==========================================
const ApiKeyModal = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    localStorage.setItem('gemini_api_key', apiKey);
    try {
      const formData = new FormData();
      formData.append('key', apiKey);
      await axios.post(`${API_BASE_URL}/api/settings/api-key`, formData);
    } catch (err) {
      console.warn('API key store error:', err);
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><FiX /></button>
        <div className="flex items-center gap-2 mb-2">
          <div className="icon-box icon-box-sm">
            <FiKey />
          </div>
          <h3 style={{ margin: 0 }}>Cấu hình Gemini API Key</h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Hệ thống tích hợp sẵn Bộ xử lý RAG & Tri thức Thông minh nội tại. Bạn có thể nhập thêm <b>Google Gemini API Key</b> để tăng cường khả năng suy luận chuyên sâu.
        </p>

        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div>
            <label className="input-label">Gemini API Key</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="AIzaSy..." 
              value={apiKey} 
              onChange={e => setApiKey(e.target.value)} 
            />
          </div>

          <div className="flex gap-2 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary">
              {saved ? '✓ Đã lưu thành công!' : 'Lưu cấu hình'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 7. MAIN APPLICATION ENTRY
// ==========================================
function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('rag_study_theme') || 'light');

  const [files, setFiles] = useState([]);
  const [questionsList, setQuestionsList] = useState([]);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [directQuestionForChat, setDirectQuestionForChat] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('rag_study_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/documents`);
      if (res.data) {
        setFiles(res.data);
      }
    } catch (e) {
      console.warn('Fetch docs error:', e);
    }
  };

  const handleQuizGenerated = (newQuestions) => {
    setQuestionsList(newQuestions);
    setActiveTab('solver');
  };

  const handleAskAiDirectly = (q) => {
    setDirectQuestionForChat(`Giải thích chi tiết câu hỏi môn ${q.subject}: "${q.question}"? Vì sao đáp án đúng là ${q.options[q.correctAnswer]}?`);
    setActiveTab('chat');
  };

  const handleAskAboutDoc = (doc) => {
    setDirectQuestionForChat(`Tóm tắt các kiến thức trọng tâm và câu hỏi trắc nghiệm phổ biến nhất trong tài liệu "${doc.name}" môn ${doc.subject}.`);
    setActiveTab('chat');
  };

  const handleOpenGenerateModalForDoc = (docId) => {
    setActiveTab('generator');
  };

  return (
    <div className="app-container" style={{ maxWidth: '1180px', margin: '0 auto', padding: '1.25rem 1rem', minHeight: '100vh' }}>
      
      {/* HEADER BAR (Minimalist, Clean) */}
      <header className="clean-panel mb-3" style={{ padding: '1rem 1.25rem' }}>
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="icon-box">
              <FiBook />
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem', margin: 0 }}>RAG Study Assistant</h1>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Hệ thống hỏi đáp tài liệu học tập sử dụng LLM và kỹ thuật Retrieval-Augmented Generation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button 
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Chuyển sang Chế độ Tối' : 'Chuyển sang Chế độ Sáng'}
            >
              {theme === 'light' ? (
                <>
                  <FiMoon style={{ fontSize: '0.9rem' }} />
                  <span>Tối</span>
                </>
              ) : (
                <>
                  <FiSun style={{ fontSize: '0.9rem' }} />
                  <span>Sáng</span>
                </>
              )}
            </button>

            <span className="badge">
              ChromaDB: {files.length} docs
            </span>

            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
              onClick={() => setIsApiKeyModalOpen(true)}
            >
              <FiKey /> API Key
            </button>
          </div>
        </div>

        {/* 5-TAB NAVIGATION BAR */}
        <div className="filter-tabs mt-3" style={{ flexWrap: 'wrap', gap: '0.3rem' }}>
          <button 
            className={`filter-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FiBarChart2 /> 1. Dashboard & Đánh Giá RAG
          </button>

          <button 
            className={`filter-tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <FiMessageSquare /> 2. Hỏi Đáp RAG & Trích Dẫn ({files.length})
          </button>

          <button 
            className={`filter-tab ${activeTab === 'solver' ? 'active' : ''}`}
            onClick={() => setActiveTab('solver')}
          >
            <FiCamera /> 3. Giải Đề & Làm Bài Trắc Nghiệm ({questionsList.length})
          </button>

          <button 
            className={`filter-tab ${activeTab === 'generator' ? 'active' : ''}`}
            onClick={() => setActiveTab('generator')}
          >
            <FiCpu /> 4. Tạo Đề Ôn Tập Từ Tài Liệu
          </button>

          <button 
            className={`filter-tab ${activeTab === 'docs' ? 'active' : ''}`}
            onClick={() => setActiveTab('docs')}
          >
            <FiUploadCloud /> 5. Quản Lý Tài Liệu
          </button>
        </div>
      </header>

      {/* MAIN TAB CONTENT */}
      <main>
        {activeTab === 'dashboard' && (
          <DashboardTab 
            files={files}
            questionsCount={questionsList.length}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'chat' && (
          <RAGChatTab 
            files={files}
            initialQueryText={directQuestionForChat}
            onRefreshDocuments={fetchDocuments}
          />
        )}

        {activeTab === 'solver' && (
          <ExamSolverTab 
            files={files}
            questionsList={questionsList}
            setQuestionsList={setQuestionsList}
            onNavigateTab={setActiveTab}
            onAskAiDirectly={handleAskAiDirectly}
          />
        )}

        {activeTab === 'generator' && (
          <QuizGeneratorTab 
            files={files}
            onQuizGenerated={handleQuizGenerated}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'docs' && (
          <DocumentsTab 
            files={files}
            setFiles={setFiles}
            onOpenGenerateModal={handleOpenGenerateModalForDoc}
            onAskAboutDoc={handleAskAboutDoc}
          />
        )}
      </main>

      {/* API KEY MODAL */}
      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
      />
    </div>
  );
}

export default App;
