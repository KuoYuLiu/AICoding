#include <stdio.h>

int unique(int *a, int n) {
    int *w = a;
    for (int *r = a + 1; r < a + n; r++)
        if (*r != *w) *++w = *r;
    return (int)(w - a) + 1;
}

int main(void) {
    int n, a[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int k = unique(a, n);
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n");
    return 0;
}
