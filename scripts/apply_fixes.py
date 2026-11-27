import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

# Fix map for broken single letter prefix kerning
kerning_fixes = {
    r'\bV oice\b': 'Voice',
    r'\bT omato\b': 'Tomato',
    r'\bT reatment\b': 'Treatment',
    r'\bT ranspiration\b': 'Transpiration',
    r'\bV allabhbai\b': 'Vallabhbhai',
    r'\bW illiam\b': 'William',
    r'\bV enkatapati\b': 'Venkatapati',
    r'\bT elangana\b': 'Telangana',
    r'\bV isakhapatnam\b': 'Visakhapatnam',
    r'\bT adashi\b': 'Tadashi',
    r'\bi nternal\b': 'internal',
    r'\bSO 2\b': 'SO₂',
    r'\bSO2\b': 'SO₂'
}

def clean_text(txt):
    if not txt:
        return txt
    for pat, rep in kerning_fixes.items():
        txt = re.sub(pat, rep, txt)
    return txt

for q in questions:
    qid = q['id']
    q['question'] = clean_text(q['question'])
    q['options'] = [clean_text(opt) for opt in q['options']]

    # 1. Underlined words in English section
    if qid == 1:
        q['question'] = (
            "Choose the word which is similar in meaning to the underlined word in this sentence.\n"
            "The poor family has no visible means of <u>subsistence</u>."
        )
    elif qid == 2:
        q['question'] = (
            "Choose the word that is nearest in meaning to the underlined word in the sentence.\n"
            "His Cartoons <u>lampooned</u> the leaders of his time."
        )
    elif qid == 3:
        q['question'] = (
            "Choose the antonym of the underlined word in the sentence.\n"
            "Kiran’s attendance at school was <u>sporadic</u>."
        )
    elif qid == 4:
        q['question'] = (
            "Choose the word that has the opposite meaning of the underlined word in the sentence.\n"
            "When she saw the stranger, her eyes <u>dilated</u> with fear."
        )
    elif qid == 11:
        q['question'] = (
            "Choose the meaning of the underlined phrase/idiom.\n"
            "He is a sensible person and knows how to <u>button his lip</u>."
        )
    elif qid == 12:
        q['question'] = (
            "Choose the meaning of the underlined phrase/idiom.\n"
            "Envy is just like a <u>Green-eyed monster</u> which can destroy everything."
        )

    # 2. Math & Physics symbol fixes
    elif qid == 31:
        q['question'] = (
            "A tower is in the shape of a cylinder surmounted by an inverted cone of the same base area "
            "as that of the cylinder. If the radius and height of the cylinder are 2√6 m and 14 m "
            "respectively and the height of the cone is 5 m, then the lateral surface area of the tower (in sq.m) is"
        )
        q['options'] = ['330', '220√6', '330√6', '220']

    elif qid == 45:
        q['question'] = "19 of 21 + 27 − 36 ÷ 3 × 6 + <span style=\"text-decoration: overline;\">4 − 2</span> ="

    elif qid == 47:
        q['question'] = "The sum of the 9th term and 12th term of the series 1/7, 1/11, 1/15, ... is"
        q['options'] = ['1/221', '10/663', '10/221', '98/2365']

    elif qid == 48:
        q['options'] = ['1/13', '2/13', '3/13', '4/13']

    elif qid == 49:
        q['options'] = ['5/6', '5/12', '1/6', '7/12']

    elif qid == 50:
        q['options'] = ['3/8', '1/2', '1/4', '1/8']

    elif qid == 52:
        q['question'] = "The tenth term in the sequence 4/21, 2/7, 3/7, 2/3, 1, ... is"
        q['options'] = ['15/7', '62/21', '27/7', '104/21']

    elif qid == 61:
        q['question'] = (
            "A point B is 25√2 m away along North-East direction from A. Another point C is 50 m "
            "distant along West direction from B. The end point D is 50√2 m away along South-East "
            "direction from C. Then the distance (in meters) between points B and D is"
        )
        q['options'] = ['50√2', '50', '25', '25√2']

    elif qid == 75:
        q['question'] = (
            "Statement : A and B are extremities of a diameter of a circle. P and Q are any two "
            "points on the circle such that APBQ is a quadrilateral.\n"
            "Conclusions :\n"
            "I) ∠APB = ∠AQB\n"
            "II) ∠PAQ = ∠QBP"
        )

    elif qid == 77:
        q['options'] = [
            'mv² / R',
            '2mv² / (πR)',
            'mv² / (πR)',
            'mv² / (2πR)'
        ]

    elif qid == 78:
        q['options'] = ['0', '4 × 10³', '16 × 10³', '8 × 10³']

    elif qid == 100:
        # Clean residual Telugu text from option 4
        q['options'][3] = "I, II, III and IV"

# Save updated JSON
with open('data/ap_pc_2023_set_a.json', 'w', encoding='utf-8') as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)

# Save updated JS
with open('images/q82_circuit.png', 'rb') as img_f:
    import base64
    b64_img = 'data:image/png;base64,' + base64.b64encode(img_f.read()).decode('utf-8')

for q in questions:
    if q['id'] == 82:
        q['imageData'] = b64_img

with open('js/questions-ap-2023-set-a.js', 'w', encoding='utf-8') as f:
    f.write('// Official AP Police Constable Preliminary Exam (Set A - 22.01.2023)\n')
    f.write('// 200 Questions with Official Answer Key\n')
    f.write('window.AP_PC_2023_SET_A = ')
    json.dump(questions, f, ensure_ascii=False, indent=2)
    f.write(';\n')

print("Successfully updated questions data with all underline, math, and font fixes!")

