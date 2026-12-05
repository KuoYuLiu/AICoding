#include <stdio.h>
#include <math.h>

int isSquare(long long x) {
    if (x < 0) return 0;
    long long r = (long long)sqrt((double)x);
    while (r * r > x) r--;
    while ((r + 1) * (r + 1) <= x) r++;
    return r * r == x;
}

int isFib(long long n) {
    return isSquare(5 * n * n + 4) || isSquare(5 * n * n - 4);
}

int main(void) {
    int n;
    long long x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lld", &x);
        printf("%s\n", isFib(x) ? "yes" : "no");
    }
    return 0;
}
