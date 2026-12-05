#include <stdio.h>

int main(void) {
    static int a[100000];
    int n, k, pos = 1;
    long long s = 0, best;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < k; i++) s += a[i];
    best = s;
    for (int i = k; i < n; i++) {
        s += a[i] - a[i - k];
        if (s > best) {
            best = s;
            pos = i - k + 2;
        }
    }
    printf("%lld %d\n", best, pos);
    return 0;
}
