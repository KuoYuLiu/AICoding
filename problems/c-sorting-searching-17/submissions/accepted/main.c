#include <stdio.h>

long long pieces(int a[], int n, long long len) {
    long long c = 0;
    for (int i = 0; i < n; i++) c += a[i] / len;
    return c;
}

int main(void) {
    static int a[100000];
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    long long lo = 0, hi = 1000000000;
    while (lo < hi) {
        long long mid = (lo + hi + 1) / 2;
        if (pieces(a, n, mid) >= k) lo = mid;
        else hi = mid - 1;
    }
    printf("%lld\n", lo);
    return 0;
}
