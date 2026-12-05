#include <stdio.h>

int main(void) {
    int d, n;
    scanf("%d %d", &d, &n);
    printf(" Su Mo Tu We Th Fr Sa\n");
    int col = 0;
    for (int i = 0; i < d; i++) {
        printf("   ");
        col++;
    }
    for (int day = 1; day <= n; day++) {
        printf("%3d", day);
        col++;
        if (col == 7) {
            printf("\n");
            col = 0;
        }
    }
    if (col != 0) printf("\n");
    return 0;
}
