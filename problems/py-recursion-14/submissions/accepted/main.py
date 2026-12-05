step = 0

def hanoi(n, src, mid, dst):
    global step
    if n == 0:
        return
    hanoi(n - 1, src, dst, mid)
    step += 1
    print(f"第 {step} 步：從 {src} 到 {dst}")
    hanoi(n - 1, mid, src, dst)

hanoi(int(input()), "A", "B", "C")
