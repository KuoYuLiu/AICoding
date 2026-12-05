#include <stdio.h>

int main(void) {
    int r, k, c, a[10][10], b[10][10];
    scanf("%d %d %d", &r, &k, &c);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < k; j++) scanf("%d", &a[i][j]);
    for (int i = 0; i < k; i++)
        for (int j = 0; j < c; j++) scanf("%d", &b[i][j]);
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            int s = 0;
            for (int t = 0; t < k; t++) s += a[i][t] * b[t][j];
            printf(j == 0 ? "%d" : " %d", s);
        }
        printf("\n");
    }
    return 0;
}
