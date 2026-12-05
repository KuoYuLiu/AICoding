#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char w[100][31];

int cmp(const void *a, const void *b) {
    const char *x = a, *y = b;
    size_t lx = strlen(x), ly = strlen(y);
    if (lx != ly) return lx < ly ? -1 : 1;
    return strcmp(x, y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%30s", w[i]);
    qsort(w, n, sizeof w[0], cmp);
    for (int i = 0; i < n; i++) printf("%s\n", w[i]);
    return 0;
}
