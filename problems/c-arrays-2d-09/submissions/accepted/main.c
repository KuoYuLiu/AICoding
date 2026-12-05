#include <stdio.h>

int main(void) {
    int r, c;
    char g[20][21];
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++) scanf("%20s", g[i]);
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            if (g[i][j] == '#') {
                printf("#");
                continue;
            }
            int k = 0;
            for (int d = 0; d < 4; d++) {
                int x = i + dr[d], y = j + dc[d];
                if (x >= 0 && x < r && y >= 0 && y < c && g[x][y] == '#') k++;
            }
            printf("%d", k);
        }
        printf("\n");
    }
    return 0;
}
