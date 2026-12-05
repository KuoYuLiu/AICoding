#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    printf("No  Square\n");
    for (int i = 1; i <= n; i++) {
        printf("%-4d%6d\n", i, i * i);
    }
    return 0;
}
