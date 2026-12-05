#include <stdio.h>

int main(void) {
    int r, c, g[20][20], best = 0;
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &g[i][j]);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            for (int k = 1; i + k <= r && j + k <= c; k++) {
                int ok = 1;
                for (int x = i; x < i + k && ok; x++)
                    for (int y = j; y < j + k; y++)
                        if (g[x][y] == 0) {
                            ok = 0;
                            break;
                        }
                if (!ok) break;
                if (k > best) best = k;
            }
    printf("%d\n", best);
    return 0;
}
