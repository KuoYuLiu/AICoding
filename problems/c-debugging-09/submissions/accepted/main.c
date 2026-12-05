#include <stdio.h>

int main(void) {
    int n, x, sum = 0;
    scanf("%d", &n);
    if (n == 0) {
        printf("no data\n");
        return 0;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        sum += x;
    }
    printf("%.2f\n", (double)sum / n);
    return 0;
}
