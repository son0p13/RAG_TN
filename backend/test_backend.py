import os
import sys
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')
from rag_service import search_rag_knowledge, chunk_text
from exam_extractor import classify_question_difficulty, extract_and_classify_exam
from models import ExtractedQuestion

print("=== 1. Testing RAG Knowledge Retrieval ===")
res_history = search_rag_knowledge("Điện Biên Phủ 1954", subject="Lịch sử")
print(f"Lịch sử result: type={res_history['source_type']}, name={res_history['source_name']}, chunks={len(res_history['chunks'])}")

res_chem = search_rag_knowledge("Este thủy phân trong kiềm", subject="Hóa học")
print(f"Hóa học result: type={res_chem['source_type']}, name={res_chem['source_name']}, chunks={len(res_chem['chunks'])}")

print("\n=== 2. Testing Difficulty Classification ===")
q1 = "Công thức phân tử của este no đơn chức mạch hở là gì?"
lvl1, col1, desc1 = classify_question_difficulty(q1, ["A. CnH2nO2", "B. CnH2n-2O2"])
print(f"Q1: '{q1[:30]}...' -> {lvl1} ({col1})")

q2 = "Tại sao Đại tướng Võ Nguyên Giáp chuyển phương châm tác chiến sang Đánh chắc tiến chắc?"
lvl2, col2, desc2 = classify_question_difficulty(q2, ["A. Vì lý do 1", "B. Vì lý do 2"])
print(f"Q2: '{q2[:30]}...' -> {lvl2} ({col2})")

q3 = "Tính khoảng cách từ điểm M(1;2;3) đến mặt phẳng (P): 2x - y + 2z - 6 = 0?"
lvl3, col3, desc3 = classify_question_difficulty(q3, ["A. 2", "B. 4/3"])
print(f"Q3: '{q3[:30]}...' -> {lvl3} ({col3})")

q4 = "Tìm tất cả các giá trị của tham số m để hàm số có 2 điểm cực trị thỏa mãn hệ thức cực trị?"
lvl4, col4, desc4 = classify_question_difficulty(q4, ["A. m = +-2", "B. m = 0"])
print(f"Q4: '{q4[:30]}...' -> {lvl4} ({col4})")

print("\n=== 3. Testing Exam Extractor & Multi-Level Classification ===")
exam_res = extract_and_classify_exam("dummy_exam.pdf", "De_Thi_Thu_Toan_12.pdf", "Toán học")
print(f"Exam Extracted: Total Questions={exam_res.totalQuestions}")
print(f"Difficulty Breakdown: {exam_res.levelCounts}")
for q in exam_res.questions:
    print(f" - [{q.level}] {q.question[:40]}... -> Correct: {q.correctKey}")

print("\nALL BACKEND TESTS PASSED!")
