import sys
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

# 1. Get documents
r_docs = client.get('/api/documents')
print('1. Get docs status:', r_docs.status_code, 'Count:', len(r_docs.json()))
for d in r_docs.json():
    print(f"   • [{d['subject']}] {d['name']} ({d['chunksCount']} chunks, {d['size']} bytes)")

# 2. Ask RAG question
query = 'Thuật toán BFS sử dụng cấu trúc dữ liệu nào và có độ phức tạp bao nhiêu?'
r_rag = client.post('/api/rag/ask', json={'query': query})
print('\n2. RAG Query:', query)
print('   Status:', r_rag.status_code)
data = r_rag.json()
print('   Answer:\n', data.get('answer'))
print('\n   Citations:')
for cit in data.get('citations', []):
    print(f"   • Nguồn: {cit.get('docName')} (Trang {cit.get('pageNumber')}) -> {cit.get('excerpt')[:70]}...")

# 3. Generate quiz
r_quiz = client.post('/api/quiz/generate', json={'subject': 'Cơ sở dữ liệu', 'numQuestions': 4})
print('\n3. Quiz Generation Status:', r_quiz.status_code, 'Questions count:', len(r_quiz.json().get('questions', [])))
for q in r_quiz.json().get('questions', []):
    print(f"   • [{q.get('level')}] {q.get('question')[:50]}... -> Đáp án: {q.get('correctKey')}")

# 4. Evaluation metrics
r_eval = client.get('/api/evaluation/metrics')
eval_data = r_eval.json()
print('\n4. Evaluation Metrics Status:', r_eval.status_code)
print(f"   • Precision@K: {eval_data.get('precisionAtK')}%")
print(f"   • Recall@K: {eval_data.get('recallAtK')}%")
print(f"   • Faithfulness: {eval_data.get('faithfulness')}%")
print(f"   • Answer Relevance: {eval_data.get('answerRelevance')}%")
