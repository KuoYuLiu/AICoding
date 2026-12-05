#include <stdio.h>

int main(void) {
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);
    double diff = a + b - c;
    if (diff < 0) diff = -diff;
    printf(diff < 1e-9 ? "equal\n" : "not equal\n");
    return 0;
}
