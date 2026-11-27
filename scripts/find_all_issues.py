import pymupdf
import json

doc = pymupdf.open('AP PYQ\'s/Set-A_2023_QP.pdf')

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

# Let's inspect each question
for q in questions:
    qid = q['id']
    txt = q['question']
    opts = q['options']
    
    # 1. Underlined questions
    if 'underlined' in txt.lower():
        print(f"Q{qid} (Underlined): {txt}")
        
    # 2. Check for missing fractions like digits with space: e.g. '1 13' or '5 6' or '221'
    for i, opt in enumerate(opts):
        # if opt looks like "1 13" or "5 6"
        parts = opt.split()
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            print(f"Q{qid} Opt {i+1} might be fraction: '{opt}' -> {parts[0]}/{parts[1]}")
            
    # 3. Check question text for broken expressions
    if any(k in txt for k in ['of 21', 'sequence', 'series', 'APB', 'kinetic energy', 'converters']):
        print(f"Q{qid} Check: {txt[:100]}...")

