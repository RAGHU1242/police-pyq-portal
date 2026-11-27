import pymupdf
import json
import re

with open('data/ap_pc_2023_set_a.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

print(f"Loaded {len(questions)} questions")

# Let's inspect each question's text and options
for q in questions:
    qid = q['id']
    txt = q['question']
    
    # Check for Anu-Telugu leftover
    anu_chars = set('ü¢£¤¥¦§¨©ª«¬®¯±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûýþÿ')
    found_anu = [c for c in txt if c in anu_chars]
    if found_anu:
        print(f"Q{qid} has anu in question: {''.join(found_anu[:5])} -> {txt[:60]}...")
    for i, opt in enumerate(q['options']):
        found_anu_opt = [c for c in opt if c in anu_chars]
        if found_anu_opt:
            print(f"Q{qid} Opt {i+1} has anu: {''.join(found_anu_opt[:5])} -> {opt}")


