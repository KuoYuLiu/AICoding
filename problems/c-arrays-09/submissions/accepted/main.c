#include <stdio.h>

int main(void) {
    static long long pre[100001];
    int n, q, x, l, r;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        scanf("%d", &x);
        pre[i] = pre[i - 1] + x;
    }
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d %d", &l, &r);
        printf("%lld\n", pre[r] - pre[l - 1]);
    }
    return 0;
}
