#include <stdio.h>

int main(void) {
    long long base, e, mod;
    scanf("%lld %lld %lld", &base, &e, &mod);
    long long result = 1 % mod;
    base %= mod;
    while (e > 0) {
        if (e % 2 == 1) result = result * base % mod;
        base = base * base % mod;
        e /= 2;
    }
    printf("%lld\n", result);
    return 0;
}
