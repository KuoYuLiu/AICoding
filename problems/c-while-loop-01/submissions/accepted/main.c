#include <stdio.h>

int main(void) {
    long long n, sum = 0;
    int k = 0;
    scanf("%lld", &n);
    while (sum <= n) {
        k++;
        sum += k;
    }
    printf("%d\n", k);
    return 0;
}
