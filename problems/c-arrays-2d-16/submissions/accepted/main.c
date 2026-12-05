#include <stdio.h>

int main(void) {
    int r, c, x = 0, y = 0, moved = 0;
    char g[20][21], cmd[101];
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++) {
        scanf("%20s", g[i]);
        for (int j = 0; j < c; j++)
            if (g[i][j] == 'S') {
                x = i;
                y = j;
            }
    }
    scanf("%100s", cmd);
    for (int k = 0; cmd[k] != '\0'; k++) {
        int nx = x, ny = y;
        if (cmd[k] == 'U') nx--;
        else if (cmd[k] == 'D') nx++;
        else if (cmd[k] == 'L') ny--;
        else ny++;
        if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] != '#') {
            x = nx;
            y = ny;
            moved++;
        }
    }
    printf("%d %d %d\n", x + 1, y + 1, moved);
    return 0;
}
