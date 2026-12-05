#include <stdio.h>

int main(void) {
    char f1, f2;
    int r1, r2;
    if (scanf(" %c%d %c%d", &f1, &r1, &f2, &r2) != 4 || f1 < 'a' || f1 > 'h' || f2 < 'a' || f2 > 'h' || r1 < 1 || r1 > 8 || r2 < 1 || r2 > 8) {
        printf("invalid\n");
        return 0;
    }
    int dx = f1 - f2, dy = r1 - r2;
    if (dx < 0) dx = -dx;
    if (dy < 0) dy = -dy;
    printf(((dx == 1 && dy == 2) || (dx == 2 && dy == 1)) ? "yes\n" : "no\n");
    return 0;
}
