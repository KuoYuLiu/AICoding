a = input().strip()[::-1]
b = input().strip()[::-1]
result = []
carry = 0
for i in range(max(len(a), len(b))):
    da = int(a[i]) if i < len(a) else 0
    db = int(b[i]) if i < len(b) else 0
    s = da + db + carry
    result.append(str(s % 10))
    carry = s // 10
if carry:
    result.append(str(carry))
print("".join(reversed(result)))
