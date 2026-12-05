#include <stdio.h>
#include <string.h>

struct Term {
    int c, e;
};

int main(void) {
    struct Term a[101], b[101];
    int n, m, coef[101] = {0}, any = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &a[i].c, &a[i].e);
        coef[a[i].e] += a[i].c;
    }
    scanf("%d", &m);
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &b[i].c, &b[i].e);
        coef[b[i].e] += b[i].c;
    }
    for (int e = 100; e >= 0; e--)
        if (coef[e] != 0) {
            printf(any ? " %dx^%d" : "%dx^%d", coef[e], e);
            any = 1;
        }
    printf(any ? "\n" : "0\n");
    return 0;
}
