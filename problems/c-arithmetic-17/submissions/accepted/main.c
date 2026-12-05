#include <stdio.h>

int main(void) {
    long long p, q, r, s;
    scanf("%lld/%lld %lld/%lld", &p, &q, &r, &s);
    long long num = p * s + r * q, den = q * s;
    if (den < 0) {
        num = -num;
        den = -den;
    }
    long long x = num < 0 ? -num : num, y = den;
    while (y != 0) {
        long long t = x % y;
        x = y;
        y = t;
    }
    if (x == 0) x = 1;
    num /= x;
    den /= x;
    if (den == 1) printf("%lld\n", num);
    else printf("%lld/%lld\n", num, den);
    return 0;
}
