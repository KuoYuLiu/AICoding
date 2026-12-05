#include <stdio.h>
#include <stdlib.h>

int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    long long aa = a < 0 ? -(long long)a : a, bb = b < 0 ? -(long long)b : b;
    if (aa != bb) return aa < bb ? -1 : 1;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    scanf("%d", &n);
    int *a = malloc(sizeof(int) * n);
    if (a == NULL) return 1;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n");
    free(a);
    return 0;
}
