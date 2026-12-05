#include <stdio.h>

int a[100000], tmp[100000];

long long mergeSort(int lo, int hi) {
    if (hi - lo <= 1) return 0;
    int mid = (lo + hi) / 2;
    long long inv = mergeSort(lo, mid) + mergeSort(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid || j < hi) {
        if (j >= hi || (i < mid && a[i] <= a[j])) tmp[k++] = a[i++];
        else {
            inv += mid - i;
            tmp[k++] = a[j++];
        }
    }
    for (int t = lo; t < hi; t++) a[t] = tmp[t];
    return inv;
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    long long inv = mergeSort(0, n);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%lld\n", inv);
    return 0;
}
