#include <stdio.h>

int main(void) {
    long long n, rev = 0;
    scanf("%lld", &n);
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    printf("%lld\n", rev);
    return 0;
}
