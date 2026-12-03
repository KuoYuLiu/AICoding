def is_palindrome(s):
    s = s.lower()
    return s == s[::-1]

n = int(input())
found = [w for w in input().split() if is_palindrome(w)]
if found:
    print("\n".join(found))
else:
    print("無")
