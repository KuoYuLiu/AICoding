#include <stdio.h>

int lowerBound(int a[], int n, int x) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int main(void) {
    static int a[100000];
    int n, q, x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &x);
        int l = lowerBound(a, n, x), u = lowerBound(a, n, x + 1);
        printf("%d %d\n", l + 1, u - l);
    }
    return 0;
}
