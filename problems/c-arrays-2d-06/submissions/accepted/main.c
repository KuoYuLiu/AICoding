#include <stdio.h>

int main(void) {
    int n, m, s[10][10];
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) {
        int t = 0;
        for (int j = 0; j < m; j++) {
            scanf("%d", &s[i][j]);
            t += s[i][j];
        }
        printf("%d\n", t);
    }
    for (int j = 0; j < m; j++) {
        int t = 0;
        for (int i = 0; i < n; i++) t += s[i][j];
        printf(j == 0 ? "%.1f" : " %.1f", (double)t / n);
    }
    printf("\n");
    return 0;
}
