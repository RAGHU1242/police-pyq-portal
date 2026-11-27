import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print("Checking all 200 questions...")

# 1. Check questions 1 to 30 (English section) in detail
print("\n--- English Section (1-30) ---")
for q in data[:30]:
    print(f"Q{q['id']}: {q['question']}")
    print(f"   Options: {q['options']}")

# 2. Check math formulas in 31 to 60
print("\n--- Math formulas checking (31-60) ---")
for q in data[30:60]:
    txt = q['question']
    # Check if there are weird symbols or broken equations
    if any(c in txt for c in ['+', '-', '=', '/', '×', '÷', '√', '^']):
        print(f"Q{q['id']}: {txt}")

# 3. Check any weird characters in all questions
print("\n--- Checking for leftover garbage or broken characters ---")
for q in data:
    txt = q['question']
    for i, opt in enumerate(q['options']):
        if re.search(r'[\u0080-\u00ff]', opt):
            print(f"Q{q['id']} Opt {i+1} has latin-1: {opt}")

