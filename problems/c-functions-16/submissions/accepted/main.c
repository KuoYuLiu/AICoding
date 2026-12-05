#include <stdio.h>

int indexOf(int a[], int n, int v) {
    for (int i = 0; i < n; i++)
        if (a[i] == v) return i;
    return -1;
}

void reverse(int a[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}

int countIf(int a[], int n, int lo, int hi) {
    int c = 0;
    for (int i = 0; i < n; i++)
        if (a[i] >= lo && a[i] <= hi) c++;
    return c;
}

int main(void) {
    int n, a[100], v, lo, hi;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d %d %d", &v, &lo, &hi);
    printf("%d\n", indexOf(a, n, v));
    reverse(a, n);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%d\n", countIf(a, n, lo, hi));
    return 0;
}
