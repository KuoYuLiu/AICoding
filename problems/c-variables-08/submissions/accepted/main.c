#include <stdio.h>

int main(void) {
    int c;
    scanf("%d", &c);
    double f = c * 9 / 5.0 + 32;
    printf("%.1f\n", f);
    return 0;
}
