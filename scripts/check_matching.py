import json

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

match_qs = [q for q in questions if 'match the' in q['question'].lower() or 'list-i' in q['question'].lower() or 'list - i' in q['question'].lower()]

print(f"Total matching questions: {len(match_qs)}")
for q in match_qs:
    print(f"=== Q{q['id']} ===")
    print(q['question'])
    print(f"Opts: {q['options']}")

