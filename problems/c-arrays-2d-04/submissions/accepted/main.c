#include <stdio.h>

int main(void) {
    int n, a[10][10], d1 = 0, d2 = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) scanf("%d", &a[i][j]);
    for (int i = 0; i < n; i++) {
        d1 += a[i][i];
        d2 += a[i][n - 1 - i];
    }
    printf("%d %d\n", d1, d2);
    return 0;
}
