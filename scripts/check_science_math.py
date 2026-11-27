import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

for q in questions[60:]: # Q61 to Q200
    qid = q['id']
    txt = q['question']
    opts = q['options']
    
    # Check for symbols or numbers in question or options
    # e.g., missing degrees, ratios, exponents
    if any(k in txt for k in ['ratio', 'speed', 'formula', 'Celsius', 'Ohm', 'volt', 'kinetic', 'velocity', 'acceleration', 'wavelength', 'frequency', 'heat', 'friction', 'gravity', 'pressure']):
        print(f"Q{qid} Science/Math check: {txt[:100]}...")
        print(f"   Opts: {opts}")

