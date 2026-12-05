#include <stdio.h>

int main(void) {
    double n;
    scanf("%lf", &n);
    if (n == 0) {
        printf("0.000000 0\n");
        return 0;
    }
    double x = n, prev;
    int iter = 0;
    do {
        prev = x;
        x = (x + n / x) / 2;
        iter++;
    } while (prev - x > 1e-9 || x - prev > 1e-9);
    printf("%.6f %d\n", x, iter);
    return 0;
}
