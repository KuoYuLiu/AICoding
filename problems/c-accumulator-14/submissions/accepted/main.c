#include <stdio.h>

int main(void) {
    int n, p, q;
    long long total = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &p, &q);
        total += (long long)p * q;
    }
    printf("%lld\n%lld\n", total, total > 1000 ? total * 9 / 10 : total);
    return 0;
}
