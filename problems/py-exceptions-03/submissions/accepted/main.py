words = input().split()
k = int(input())
try:
    print(words[k])
except IndexError:
    print("沒有這個位置")
