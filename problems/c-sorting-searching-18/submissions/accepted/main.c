#include <stdio.h>

int parts = 0;

void quickSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    parts++;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) {
            int temp = a[i];
            a[i] = a[j];
            a[j] = temp;
            i++;
        }
    int temp = a[i];
    a[i] = a[hi];
    a[hi] = temp;
    quickSort(a, lo, i - 1);
    quickSort(a, i + 1, hi);
}

int main(void) {
    int n, a[2000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    quickSort(a, 0, n - 1);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%d\n", parts);
    return 0;
}
