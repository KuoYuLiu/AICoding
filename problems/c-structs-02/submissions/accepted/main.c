#include <stdio.h>
#include <string.h>
#include <math.h>

struct Point {
    double x, y;
};

int main(void) {
    struct Point a, b;
    scanf("%lf %lf %lf %lf", &a.x, &a.y, &b.x, &b.y);
    printf("%.2f\n", sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)));
    return 0;
}
