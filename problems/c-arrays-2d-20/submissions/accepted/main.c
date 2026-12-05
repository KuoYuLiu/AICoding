#include <stdio.h>

int main(void) {
    int r, c, k, a[40][40];
    scanf("%d %d %d", &r, &c, &k);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);
    for (int i = 0; i < r; i += k) {
        for (int j = 0; j < c; j += k) {
            int s = 0;
            for (int x = i; x < i + k; x++)
                for (int y = j; y < j + k; y++) s += a[x][y];
            printf(j == 0 ? "%d" : " %d", s / (k * k));
        }
        printf("\n");
    }
    return 0;
}
