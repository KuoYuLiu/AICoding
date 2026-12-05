#include <stdio.h>

int main(void) {
    long long x, y;
    scanf("%lld %lld", &x, &y);
    long long p = x, q = y;
    while (q != 0) {
        long long r = p % q;
        p = q;
        q = r;
    }
    printf("%lld %lld\n", p, x / p * y);
    return 0;
}
