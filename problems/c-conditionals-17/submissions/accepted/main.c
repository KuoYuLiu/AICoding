#include <stdio.h>

int main(void) {
    int ans, g, count = 0;
    scanf("%d", &ans);
    while (scanf("%d", &g) == 1) {
        count++;
        if (g < 1 || g > 100) printf("out of range\n");
        else if (g < ans) printf("bigger\n");
        else if (g > ans) printf("smaller\n");
        else {
            printf("correct\n");
            break;
        }
    }
    printf("猜了 %d 次\n", count);
    return 0;
}
