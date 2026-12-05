#include <math.h>
#include <stdio.h>

int main(void) {
    int x1, y1, x2, y2;
    scanf("%d %d %d %d", &x1, &y1, &x2, &y2);
    double dx = x1 - x2, dy = y1 - y2;
    printf("%.2f\n", sqrt(dx * dx + dy * dy));
    return 0;
}
