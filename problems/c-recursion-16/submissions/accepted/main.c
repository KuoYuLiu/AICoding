#include <stdio.h>

int bs(int a[], int lo, int hi, int x) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid + 1;
    if (a[mid] < x) return bs(a, mid + 1, hi, x);
    return bs(a, lo, mid - 1, x);
}

int main(void) {
    static int a[100000];
    int n, q, x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &q);
    for (int i = 0; i < q; i++) {
        scanf("%d", &x);
        printf(i == 0 ? "%d" : " %d", bs(a, 0, n - 1, x));
    }
    printf("\n");
    return 0;
}
