#include <stdio.h>

int rowSum(const int *row, int c) {
    int s = 0;
    for (int j = 0; j < c; j++) s += row[j];
    return s;
}

int main(void) {
    int r, c, m[10][10], best = 0;
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &m[i][j]);
    for (int i = 0; i < r; i++) {
        printf(i == 0 ? "%d" : " %d", rowSum(m[i], c));
        if (rowSum(m[i], c) > rowSum(m[best], c)) best = i;
    }
    printf("\n%d\n", best + 1);
    return 0;
}
