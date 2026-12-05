#include <stdio.h>

int main(void) {
    int r, c, a[10][10];
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);
    for (int j = 0; j < c; j++) {
        for (int i = 0; i < r; i++) printf(i == 0 ? "%d" : " %d", a[i][j]);
        printf("\n");
    }
    return 0;
}
