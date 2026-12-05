price = {"tea": 30, "coffee": 55, "cake": 80}
try:
    print(price[input()])
except KeyError:
    print("沒有賣")
