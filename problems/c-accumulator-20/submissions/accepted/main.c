#include <stdio.h>

int main(void) {
    int n, cnt[10] = {0};
    long long x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lld", &x);
        if (x == 0) cnt[0]++;
        while (x > 0) {
            cnt[x % 10]++;
            x /= 10;
        }
    }
    for (int d = 0; d < 10; d++)
        if (cnt[d] > 0) printf("%d %d\n", d, cnt[d]);
    return 0;
}
