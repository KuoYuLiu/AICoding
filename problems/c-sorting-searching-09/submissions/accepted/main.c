#include <stdio.h>
#include <stdlib.h>

struct Pt {
    int x, y;
};

int cmp(const void *a, const void *b) {
    const struct Pt *p = a, *q = b;
    if (p->x != q->x) return (p->x > q->x) - (p->x < q->x);
    return (p->y < q->y) - (p->y > q->y);
}

int main(void) {
    int n;
    struct Pt pt[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d %d", &pt[i].x, &pt[i].y);
    qsort(pt, n, sizeof pt[0], cmp);
    for (int i = 0; i < n; i++) printf("%d %d\n", pt[i].x, pt[i].y);
    return 0;
}
