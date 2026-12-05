#include <stdio.h>

int main(void) {
    int n, m, a[100], b[100], i = 0, j = 0, k = 0;
    scanf("%d %d", &n, &m);
    for (int t = 0; t < n; t++) scanf("%d", &a[t]);
    for (int t = 0; t < m; t++) scanf("%d", &b[t]);
    while (i < n || j < m) {
        int v = (j >= m || (i < n && a[i] <= b[j])) ? a[i++] : b[j++];
        printf(k++ == 0 ? "%d" : " %d", v);
    }
    printf("\n");
    return 0;
}
