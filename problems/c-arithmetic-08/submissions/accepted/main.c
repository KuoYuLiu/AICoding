#include <stdio.h>

int main(void) {
    int x, y;
    scanf("%d %d", &x, &y);
    int r = x % y;
    int abs_y = y < 0 ? -y : y;
    int math_mod = (r % abs_y + abs_y) % abs_y;
    printf("%d %d %d\n", x / y, r, math_mod);
    return 0;
}
