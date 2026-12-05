#include <stdio.h>

int main(void) {
    long long x, sum = 0;
    int n = 0;
    while (scanf("%lld", &x) == 1) {
        sum += x;
        n++;
    }
    printf("%d %lld %.2f\n", n, sum, n == 0 ? 0.0 : (double)sum / n);
    return 0;
}
