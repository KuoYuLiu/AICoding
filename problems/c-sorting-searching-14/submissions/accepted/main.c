#include <stdio.h>
#include <stdlib.h>

struct Meeting {
    int s, e, id;
};

int cmp(const void *a, const void *b) {
    const struct Meeting *x = a, *y = b;
    if (x->e != y->e) return (x->e > y->e) - (x->e < y->e);
    return (x->id > y->id) - (x->id < y->id);
}

int main(void) {
    int n;
    struct Meeting m[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &m[i].s, &m[i].e);
        m[i].id = i + 1;
    }
    qsort(m, n, sizeof m[0], cmp);
    int chosen[1000], k = 0, end = -1;
    for (int i = 0; i < n; i++)
        if (m[i].s >= end) {
            chosen[k++] = m[i].id;
            end = m[i].e;
        }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf(i == 0 ? "%d" : " %d", chosen[i]);
    printf("\n");
    return 0;
}
