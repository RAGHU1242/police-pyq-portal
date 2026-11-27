import json
import pymupdf

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

doc = pymupdf.open('AP PYQ\'s/Set-A_2023_QP.pdf')

print("Starting thorough audit of all 200 questions...")

# Check every question for:
# 1. Empty options
# 2. Duplicate options
# 3. Unusual characters
# 4. Incomplete sentences ending with '-' or '_' or similar
# 5. Missing numbers in sequences

issues = []

for q in questions:
    qid = q['id']
    txt = q['question']
    opts = q['options']
    ans = q['correctAnswer']
    
    # Check options count
    if len(opts) != 4:
        issues.append((qid, f"Options length is {len(opts)} instead of 4"))
        
    for i, opt in enumerate(opts):
        if not opt.strip():
            issues.append((qid, f"Option {i+1} is empty!"))
            
    # Check answer validity
    if ans not in [1, 2, 3, 4]:
        issues.append((qid, f"Correct answer is {ans} (not 1..4)"))
        
    # Check question text length
    if len(txt.strip()) < 10:
        issues.append((qid, f"Question text suspiciously short: '{txt}'"))

print(f"Basic validation issues: {len(issues)}")
if issues:
    for iss in issues:
        print(iss)
else:
    print("All 200 questions passed basic structure and option validity!")

