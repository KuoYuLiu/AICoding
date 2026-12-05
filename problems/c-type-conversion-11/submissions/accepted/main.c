#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\n", a / b);
    printf("%.2f\n", a / (double) b);
    printf("%.2f\n", (double) (a / b));
    printf("%.2f\n", a * 1.0 / b);
    return 0;
}
