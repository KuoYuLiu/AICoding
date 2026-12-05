#include <stdio.h>

int main(void) {
    int r, c, dist[30][30], qx[900], qy[900], head = 0, tail = 0;
    char g[30][31];
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++) {
        scanf("%30s", g[i]);
        for (int j = 0; j < c; j++) {
            dist[i][j] = -1;
            if (g[i][j] == 'S') {
                dist[i][j] = 0;
                qx[tail] = i;
                qy[tail++] = j;
            }
        }
    }
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1}, ans = -1;
    while (head < tail) {
        int x = qx[head], y = qy[head++];
        if (g[x][y] == 'E') {
            ans = dist[x][y];
            break;
        }
        for (int d = 0; d < 4; d++) {
            int nx = x + dr[d], ny = y + dc[d];
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] != '#' && dist[nx][ny] < 0) {
                dist[nx][ny] = dist[x][y] + 1;
                qx[tail] = nx;
                qy[tail++] = ny;
            }
        }
    }
    printf("%d\n", ans);
    return 0;
}
