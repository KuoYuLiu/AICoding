#include <stdio.h>

int main(void) {
    int r;
    scanf("%d", &r);
    double pi = 3.14159;
    printf("%.2f %.2f\n", pi * r * r, 2 * pi * r);
    return 0;
}
