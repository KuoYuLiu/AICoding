#include <stdio.h>

int main(void) {
    int n;
    double h = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) h += 1.0 / i;
    printf("%.6f\n", h);
    return 0;
}
