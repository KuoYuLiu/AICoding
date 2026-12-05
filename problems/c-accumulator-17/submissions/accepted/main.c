#include <stdio.h>

int main(void) {
    int n;
    long long x, cur, best;
    scanf("%d %lld", &n, &x);
    cur = best = x;
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        cur = cur > 0 ? cur + x : x;
        if (cur > best) best = cur;
    }
    printf("%lld\n", best);
    return 0;
}
