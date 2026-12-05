#include <stdio.h>

int R, C, painted = 0;
char g[30][31];

void fill(int i, int j) {
    if (i < 0 || i >= R || j < 0 || j >= C || g[i][j] != '.') return;
    g[i][j] = '*';
    painted++;
    fill(i + 1, j);
    fill(i - 1, j);
    fill(i, j + 1);
    fill(i, j - 1);
}

int main(void) {
    int sr, sc;
    scanf("%d %d", &R, &C);
    for (int i = 0; i < R; i++) scanf("%30s", g[i]);
    scanf("%d %d", &sr, &sc);
    fill(sr - 1, sc - 1);
    for (int i = 0; i < R; i++) printf("%s\n", g[i]);
    printf("%d\n", painted);
    return 0;
}
