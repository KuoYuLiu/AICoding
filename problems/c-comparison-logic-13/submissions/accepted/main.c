#include <stdio.h>

int main(void) {
    int x1, y1, x2, y2, n;
    scanf("%d %d %d %d %d", &x1, &y1, &x2, &y2, &n);
    for (int i = 0; i < n; i++) {
        int x, y;
        scanf("%d %d", &x, &y);
        printf((x >= x1 && x <= x2 && y >= y1 && y <= y2) ? "in\n" : "out\n");
    }
    return 0;
}
