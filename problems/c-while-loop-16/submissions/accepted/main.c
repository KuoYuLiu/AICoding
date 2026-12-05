#include <stdio.h>

int main(void) {
    int a, b, found = 0;
    scanf("%d %d", &a, &b);
    for (int x = a; x <= b; x++) {
        int digits = 0, y = x;
        while (y > 0) {
            digits++;
            y /= 10;
        }
        long long sum = 0;
        y = x;
        while (y > 0) {
            long long p = 1;
            for (int i = 0; i < digits; i++) p *= y % 10;
            sum += p;
            y /= 10;
        }
        if (sum == x) {
            printf(found ? " %d" : "%d", x);
            found = 1;
        }
    }
    printf(found ? "\n" : "none\n");
    return 0;
}
