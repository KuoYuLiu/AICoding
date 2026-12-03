def hanoi(n, src, via, dst):
    if n == 0:
        return
    hanoi(n - 1, src, dst, via)
    print(f"Move {n} from {src} to {dst}")
    hanoi(n - 1, via, src, dst)

hanoi(int(input()), "A", "B", "C")
