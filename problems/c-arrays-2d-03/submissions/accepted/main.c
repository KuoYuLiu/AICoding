#include <stdio.h>

int main(void) {
    int r, c, a[10][10], i, j;
    scanf("%d %d", &r, &c);
    for (int x = 0; x < r; x++)
        for (int y = 0; y < c; y++) scanf("%d", &a[x][y]);
    scanf("%d %d", &i, &j);
    int mx = a[0][0];
    for (int x = 0; x < r; x++)
        for (int y = 0; y < c; y++)
            if (a[x][y] > mx) mx = a[x][y];
    printf("%d\n%d\n", a[i - 1][j - 1], mx);
    return 0;
}
