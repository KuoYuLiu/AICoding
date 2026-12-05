#include <stdio.h>

int main(void) {
    int r, c, a[10][10], found = 0;
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            int ok = 1;
            for (int t = 0; t < c; t++)
                if (a[i][t] > a[i][j]) ok = 0;
            for (int t = 0; t < r; t++)
                if (a[t][j] < a[i][j]) ok = 0;
            if (ok) {
                printf("%d %d %d\n", i + 1, j + 1, a[i][j]);
                found = 1;
            }
        }
    if (!found) printf("none\n");
    return 0;
}
