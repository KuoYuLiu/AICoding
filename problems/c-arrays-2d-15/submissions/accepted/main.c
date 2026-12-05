#include <stdio.h>

int main(void) {
    int r, c, h, w, a[30][30];
    scanf("%d %d %d %d", &r, &c, &h, &w);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);
    int best = 0, bi = 0, bj = 0, has = 0;
    for (int i = 0; i + h <= r; i++)
        for (int j = 0; j + w <= c; j++) {
            int s = 0;
            for (int x = i; x < i + h; x++)
                for (int y = j; y < j + w; y++) s += a[x][y];
            if (!has || s > best) {
                best = s;
                bi = i;
                bj = j;
                has = 1;
            }
        }
    printf("%d %d %d\n", best, bi + 1, bj + 1);
    return 0;
}
