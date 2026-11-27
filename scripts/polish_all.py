import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

for q in questions:
    txt = q['question']
    
    # Clean spacing in ordinal dates
    txt = re.sub(r'(\d+)\s+(st|nd|rd|th)\b', r'\1\2', txt)
    
    # Specific cleanups
    txt = txt.replace('V AJRA', 'VAJRA')
    txt = txt.replace('V . Kamath', 'V. Kamat')
    txt = txt.replace('G .  Satish', 'G. Satish')
    txt = txt.replace('G . Satish', 'G. Satish')
    txt = txt.replace('F2 generation', 'F₂ generation')
    txt = txt.replace('ms–1', 'ms⁻¹')
    txt = txt.replace('ms –1', 'ms⁻¹')
    txt = txt.replace('IV n+{≤s¡T.', 'IV')
    
    q['question'] = txt
    
    # Options cleanup
    for i in range(len(q['options'])):
        opt = q['options'][i]
        opt = re.sub(r'(\d+)\s+(st|nd|rd|th)\b', r'\1\2', opt)
        opt = opt.replace('ms–1', 'ms⁻¹')
        opt = opt.replace('ms –1', 'ms⁻¹')
        opt = opt.replace('IV n+{≤s¡T.', 'IV')
        q['options'][i] = opt

# Ensure Q61 has the square roots
for q in questions:
    if q['id'] == 61:
        q['question'] = (
            "A point B is 25√2 m away along North-East direction from A. Another point C is 50 m "
            "distant along West direction from B. The end point D is 50√2 m away along South-East "
            "direction from C. Then the distance (in meters) between points B and D is"
        )
        q['options'] = ['50√2', '50', '25', '25√2']

# Save JSON
with open('data/ap_pc_2023_set_a.json', 'w', encoding='utf-8') as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)

# Save JS with base64 image embedded
with open('images/q82_circuit.png', 'rb') as img_f:
    import base64
    b64_img = 'data:image/png;base64,' + base64.b64encode(img_f.read()).decode('utf-8')

for q in questions:
    if q['id'] == 82:
        q['imageData'] = b64_img

with open('js/questions-ap-2023-set-a.js', 'w', encoding='utf-8') as f:
    f.write('// Official AP Police Constable Preliminary Exam (Set A - 22.01.2023)\n')
    f.write('// 200 Questions with Official Answer Key (Verified v2.0)\n')
    f.write('window.AP_PC_2023_SET_A = ')
    json.dump(questions, f, ensure_ascii=False, indent=2)
    f.write(';\n')

print("All questions polished and saved to both JSON and JS!")

