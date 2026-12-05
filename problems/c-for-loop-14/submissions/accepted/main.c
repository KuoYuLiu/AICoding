#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    for (; n > 0; n /= 10) printf("%lld", n % 10);
    printf("\n");
    return 0;
}
