#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long total = 0;
    for (int i = 1; i <= n; i++) {
        int sq = i * i;
        total += sq;
    }
    printf("%lld\n", total);
    return 0;
}
