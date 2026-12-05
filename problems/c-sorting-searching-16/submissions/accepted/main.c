#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    static int a[100000];
    int n, first = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    for (int i = 1; i < n; i++)
        if (a[i] == a[i - 1] && (i == 1 || a[i] != a[i - 2])) {
            printf(first ? "%d" : " %d", a[i]);
            first = 0;
        }
    printf(first ? "none\n" : "\n");
    return 0;
}
