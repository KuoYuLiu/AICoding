import sys
sys.setrecursionlimit(10000)

def sort_count(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    left, x = sort_count(a[:mid])
    right, y = sort_count(a[mid:])
    out = []
    i = j = 0
    count = x + y
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
            count += len(left) - i
    return out + left[i:] + right[j:], count

n = int(input())
print(sort_count(list(map(int, input().split())))[1])
