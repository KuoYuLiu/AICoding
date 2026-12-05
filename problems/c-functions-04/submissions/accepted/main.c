#include <stdio.h>

double c2f(double c) {
    return c * 9 / 5 + 32;
}

int main(void) {
    int n;
    double c;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lf", &c);
        printf("%.1f\n", c2f(c));
    }
    return 0;
}
