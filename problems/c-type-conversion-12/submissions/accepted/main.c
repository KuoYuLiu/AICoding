#include <stdio.h>

int main(void) {
    double x;
    scanf("%lf", &x);
    int whole = (int) x;
    printf("%d %.3f\n", whole, x - whole);
    return 0;
}
