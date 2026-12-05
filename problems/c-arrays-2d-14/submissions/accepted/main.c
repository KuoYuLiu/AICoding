#include <stdio.h>

int main(void) {
    int r, c, gen;
    char a[20][21], b[20][21];
    scanf("%d %d %d", &r, &c, &gen);
    for (int i = 0; i < r; i++) scanf("%20s", a[i]);
    while (gen-- > 0) {
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                int k = 0;
                for (int x = i - 1; x <= i + 1; x++)
                    for (int y = j - 1; y <= j + 1; y++)
                        if ((x != i || y != j) && x >= 0 && x < r && y >= 0 && y < c && a[x][y] == '#') k++;
                b[i][j] = (k == 3 || (a[i][j] == '#' && k == 2)) ? '#' : '.';
            }
            b[i][c] = '\0';
        }
        for (int i = 0; i < r; i++)
            for (int j = 0; j <= c; j++) a[i][j] = b[i][j];
    }
    for (int i = 0; i < r; i++) printf("%s\n", a[i]);
    return 0;
}
