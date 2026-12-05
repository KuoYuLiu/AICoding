#include <stdio.h>

int main(void) {
    double x;
    scanf("%lf", &x);
    printf("%d\n", (int) (x + 0.5));
    return 0;
}
