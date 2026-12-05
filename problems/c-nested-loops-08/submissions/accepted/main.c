#include <stdio.h>

int main(void) {
    int n, count = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        for (int j = i + 1; j <= n; j++) {
            printf("%d %d\n", i, j);
            count++;
        }
    }
    printf("%d\n", count);
    return 0;
}
