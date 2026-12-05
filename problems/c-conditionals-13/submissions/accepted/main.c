#include <stdio.h>

int main(void) {
    int a, b, x;
    scanf("%d %d %d", &a, &b, &x);
    if (a + b <= x || a + x <= b || b + x <= a) printf("not a triangle\n");
    else if (a == b && b == x) printf("equilateral\n");
    else if (a == b || b == x || a == x) printf("isosceles\n");
    else printf("scalene\n");
    return 0;
}
