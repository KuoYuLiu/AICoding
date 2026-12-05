#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int h = n / 2;
    for (int i = -h; i <= h; i++) {
        int k = h - (i < 0 ? -i : i);
        for (int j = 0; j < k; j++) printf(" ");
        for (int j = 0; j < n - 2 * k; j++) printf("*");
        printf("\n");
    }
    return 0;
}
