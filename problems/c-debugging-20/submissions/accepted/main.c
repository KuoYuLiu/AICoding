#include <stdio.h>

int main(void) {
    int n;
    long long x, mn, best = 0;
    int has = 0;
    scanf("%d %lld", &n, &mn);
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        if (!has || x - mn > best) {
            best = x - mn;
            has = 1;
        }
        if (x < mn) mn = x;
    }
    printf("%lld\n", best);
    return 0;
}
