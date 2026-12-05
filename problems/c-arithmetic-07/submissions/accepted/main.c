#include <stdio.h>

int main(void) {
    long long base, result = 1;
    int n;
    scanf("%lld %d", &base, &n);
    for (int i = 0; i < n; i++) result *= base;
    printf("%lld\n", result);
    return 0;
}
