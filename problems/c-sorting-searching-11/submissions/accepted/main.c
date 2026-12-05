#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    static int a[100000];
    int n;
    long long t;
    scanf("%d %lld", &n, &t);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        long long s = (long long)a[lo] + a[hi];
        if (s == t) {
            printf("%d %d\n", a[lo], a[hi]);
            return 0;
        }
        if (s < t) lo++;
        else hi--;
    }
    printf("none\n");
    return 0;
}
