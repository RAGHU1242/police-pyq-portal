with open('js/questions-ap-2023-set-a.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('"id": 61')
print(text[idx:idx+800])

