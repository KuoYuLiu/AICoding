#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%lld =", n);
    if (n == 1) {
        printf(" 1\n");
        return 0;
    }
    int first = 1;
    for (long long d = 2; d * d <= n; d++) {
        int k = 0;
        for (; n % d == 0; n /= d) k++;
        if (k > 0) {
            printf(first ? " %lld" : " * %lld", d);
            if (k > 1) printf("^%d", k);
            first = 0;
        }
    }
    if (n > 1) printf(first ? " %lld" : " * %lld", n);
    printf("\n");
    return 0;
}
