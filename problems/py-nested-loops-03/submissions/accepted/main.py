for i in range(1, 10):
    row = []
    for j in range(1, 10):
        row.append(f"{i}*{j}={i * j}")
    print(" ".join(row))
