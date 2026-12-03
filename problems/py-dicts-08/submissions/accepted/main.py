n = int(input())
en_zh = {}
for _ in range(n):
    en, zh = input().split()
    en_zh[en] = zh
zh_en = {zh: en for en, zh in en_zh.items()}
q = input()
if q in en_zh:
    print(en_zh[q])
elif q in zh_en:
    print(zh_en[q])
else:
    print("找不到")
