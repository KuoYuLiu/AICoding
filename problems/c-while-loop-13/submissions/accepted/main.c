#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    long long x = n + 1;
    while (1) {
        int prime = x >= 2;
        for (long long d = 2; d * d <= x; d++) {
            if (x % d == 0) {
                prime = 0;
                break;
            }
        }
        if (prime) break;
        x++;
    }
    printf("%lld\n", x);
    return 0;
}
