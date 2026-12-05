def attempt(result):
    if result == "timeout":
        raise TimeoutError()
    if result == "error":
        raise RuntimeError()
    return True

m = int(input())
results = input().split()
wait = 1
done = False
try:
    for i in range(1, m + 1):
        try:
            attempt(results[i - 1])
            print(f"第 {i} 次成功")
            done = True
            break
        except TimeoutError:
            print(f"第 {i} 次逾時，等待 {wait} 秒")
            wait *= 2
except RuntimeError:
    print("發生錯誤，停止")
    done = True
if not done:
    print("放棄")
