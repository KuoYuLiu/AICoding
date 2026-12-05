#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    long long rev = 0, x = n;
    while (x > 0) {
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    printf("%lld %s\n", rev, rev == n ? "yes" : "no");
    return 0;
}
