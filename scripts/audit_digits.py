import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

for q in questions:
    txt = q['question']
    qid = q['id']
    opts = q['options']
    
    # Check for suspicious spaces between digits
    m_txt = re.findall(r'\b\d+\s+[1-9]\b', txt)
    if m_txt:
        # ignore valid year or date patterns
        filtered = [m for m in m_txt if not (int(m.split()[0]) > 1000)]
        if filtered:
            print(f"Q{qid} text: {filtered} -> {txt[:120]}")
            
    for i, opt in enumerate(opts):
        m_opt = re.findall(r'\b\d+\s+[1-9]\b', opt)
        if m_opt:
            print(f"Q{qid} opt {i+1}: {m_opt} -> {opt}")

