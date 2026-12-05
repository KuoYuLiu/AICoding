#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%lld", n);
    while (n >= 10) {
        long long s = 0;
        while (n > 0) {
            s += n % 10;
            n /= 10;
        }
        n = s;
        printf(" %lld", n);
    }
    printf("\n");
    return 0;
}
