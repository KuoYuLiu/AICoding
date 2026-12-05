#include <stdio.h>

int main(void) {
    int n, x;
    long long sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        scanf("%d", &x);
        sum += x;
        printf(i == 1 ? "%.1f" : " %.1f", (double)sum / i);
    }
    printf("\n");
    return 0;
}
