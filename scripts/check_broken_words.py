import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for q in data:
    txt = q['question']
    qid = q['id']
    # Check for "T omato" or similar spaced letters like "T elangana" or "V oice"
    broken_words = re.findall(r'\b[A-Z]\s+[a-z]{3,}\b', txt)
    if broken_words:
        print(f"Q{qid} broken word: {broken_words}")
    for i, opt in enumerate(q['options']):
        broken_opts = re.findall(r'\b[A-Z]\s+[a-z]{3,}\b', opt)
        if broken_opts:
            print(f"Q{qid} Opt {i+1} broken word: {broken_opts}")

