import heapq

nums = list(map(int, input().split()))
k = int(input())
print(*heapq.nlargest(k, nums))
print(*heapq.nsmallest(k, nums))
