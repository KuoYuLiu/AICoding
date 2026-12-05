#include <stdio.h>

int main(void) {
    unsigned long long n;
    scanf("%llu", &n);
    unsigned long long lo = 0, hi = 1000000000ULL;
    while (lo < hi) {
        unsigned long long mid = (lo + hi + 1) / 2;
        if (mid * mid <= n) lo = mid;
        else hi = mid - 1;
    }
    printf("%llu\n", lo);
    return 0;
}
