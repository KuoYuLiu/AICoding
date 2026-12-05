#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);
    printf(fabs(a + b - c) < 1e-9 ? "equal\n" : "not equal\n");
    return 0;
}
