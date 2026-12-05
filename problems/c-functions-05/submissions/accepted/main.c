#include <stdio.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}

int main(void) {
    int a, b, first = 1;
    scanf("%d %d", &a, &b);
    for (int x = a; x <= b; x++)
        if (isPrime(x)) {
            printf(first ? "%d" : " %d", x);
            first = 0;
        }
    printf(first ? "none\n" : "\n");
    return 0;
}
