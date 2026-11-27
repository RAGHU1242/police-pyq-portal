import pymupdf
import json
import re

doc = pymupdf.open('AP PYQ\'s/Set-A_2023_QP.pdf')

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

print(f"Total questions to audit: {len(questions)}")

# Audit checklist
suspicious_patterns = [
    (r'\b\d+\s+\d+\b', 'Adjacent numbers with space (possible fraction or square root, e.g. 25 2 or 1 13)'),
    (r'\b[A-Za-z]\s+[a-z]{3,}\b', 'Broken kerning (single letter followed by lowercase word)'),
    (r'–1\b', 'Negative exponent ms–1'),
    (r'–2\b', 'Negative exponent ms–2'),
    (r'\b[A-Z]{2,}\s+[A-Z]{2,}\s*=\b', 'Geometric equality without symbols (e.g. APB AQB =)'),
    (r'underlined', 'Contains word underlined (must have <u>...</u>)'),
    (r'[\u0080-\u00ff]', 'Latin-1 artifact')
]

findings = []

for q in questions:
    qid = q['id']
    txt = q['question']
    opts = q['options']
    
    # Check question text
    for pat, desc in suspicious_patterns:
        matches = re.findall(pat, txt)
        if matches:
            # Filter out known normal numbers like "2021-22" or "30 apples" or "Rs. 392"
            filtered = []
            for m in matches:
                # ignore if it's e.g. "Rs 392" or "50 g"
                if re.match(r'^\d+\s+\d+$', m):
                    # check if numbers are small, e.g. "25 2" or "1 2"
                    nums = [int(n) for n in m.split()]
                    if (nums[0] < 100 and nums[1] < 100) or (nums[0] in [25, 50, 2, 3, 4] and nums[1] in [2, 3, 5, 6, 7]):
                        filtered.append(m)
                elif pat == 'underlined':
                    if '<u>' not in txt:
                        filtered.append(m)
                else:
                    filtered.append(m)
            if filtered:
                findings.append((qid, 'Question', desc, filtered, txt))

    # Check options
    for i, opt in enumerate(opts):
        for pat, desc in suspicious_patterns:
            matches = re.findall(pat, opt)
            if matches:
                filtered = []
                for m in matches:
                    if re.match(r'^\d+\s+\d+$', m):
                        filtered.append(m)
                    elif 'Broken' in desc:
                        # ignore valid words
                        if m not in ['A circular', 'A scaled', 'A definite', 'A decision']:
                            filtered.append(m)
                    elif pat == '[\u0080-\u00ff]' and m in ['°', '×', '÷', '−', '±']:
                        pass
                    else:
                        filtered.append(m)
                if filtered:
                    findings.append((qid, f'Option {i+1}', desc, filtered, opt))

print(f"Total suspicious findings: {len(findings)}")
for f in findings:
    print(f"Q{f[0]} [{f[1]}] - {f[2]}: {f[3]}")
    print(f"   Snippet: {f[4][:80]}")

