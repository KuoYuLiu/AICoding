import string

k = int(input())
letters = string.ascii_lowercase
print(letters)
print(letters[k % 26:] + letters[:k % 26])
