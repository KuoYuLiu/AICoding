#include <stdio.h>

int main(void) {
    int x1, y1, x2, y2;
    scanf(" (%d,%d) (%d,%d)", &x1, &y1, &x2, &y2);
    int dx = x1 > x2 ? x1 - x2 : x2 - x1;
    int dy = y1 > y2 ? y1 - y2 : y2 - y1;
    printf("%d\n", dx + dy);
    return 0;
}
