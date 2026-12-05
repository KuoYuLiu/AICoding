#include <stdio.h>
#include <stdlib.h>

struct Seg {
    int l, r;
};

int cmp(const void *a, const void *b) {
    const struct Seg *x = a, *y = b;
    if (x->l != y->l) return (x->l > y->l) - (x->l < y->l);
    return (x->r > y->r) - (x->r < y->r);
}

int main(void) {
    static struct Seg s[100000];
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d %d", &s[i].l, &s[i].r);
    qsort(s, n, sizeof s[0], cmp);
    long long total = 0;
    int cl = s[0].l, cr = s[0].r;
    for (int i = 1; i <= n; i++) {
        if (i < n && s[i].l <= cr) {
            if (s[i].r > cr) cr = s[i].r;
            continue;
        }
        printf("%d %d\n", cl, cr);
        total += (long long)cr - cl;
        if (i < n) {
            cl = s[i].l;
            cr = s[i].r;
        }
    }
    printf("%lld\n", total);
    return 0;
}
