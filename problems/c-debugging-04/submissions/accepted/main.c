#include <stdio.h>

int main(void) {
    int n;
    long long sum = 0, prod = 1;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        sum += i;
        prod *= i;
    }
    printf("%lld %lld\n", sum, prod);
    return 0;
}
