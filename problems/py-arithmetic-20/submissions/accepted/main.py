h, m = map(int, input().split())
hour = (h % 12) * 30 + m * 0.5
minute = m * 6
diff = abs(hour - minute)
diff = min(diff, 360 - diff)
print(f"{diff:.1f}")
