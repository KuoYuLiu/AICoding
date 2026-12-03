cents = round(float(input()) * 100)
taxed = cents * 105
yuan = (taxed + 9999) // 10000
print(yuan)
