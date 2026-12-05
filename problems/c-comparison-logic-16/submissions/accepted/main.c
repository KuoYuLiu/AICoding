#include <stdio.h>

int main(void) {
    int a, b, x, t;
    scanf("%d %d %d", &a, &b, &x);
    if (a > b) { t = a; a = b; b = t; }
    if (b > x) { t = b; b = x; x = t; }
    if (a > b) { t = a; a = b; b = t; }
    printf("%d %d %d\n", a, b, x);
    return 0;
}
