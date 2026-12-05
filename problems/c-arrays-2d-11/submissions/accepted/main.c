#include <stdio.h>

int main(void) {
    int n, a[10][10];
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) scanf("%d", &a[i][j]);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) printf(j == 0 ? "%d" : " %d", a[n - 1 - j][i]);
        printf("\n");
    }
    return 0;
}
