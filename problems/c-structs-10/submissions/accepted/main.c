#include <stdio.h>

struct Circle {
    double x, y, r;
};

double area(struct Circle c) {
    return 3.14159 * c.r * c.r;
}

int main(void) {
    struct Circle c[50];
    int n, best = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lf %lf %lf", &c[i].x, &c[i].y, &c[i].r);
        printf("%.2f\n", area(c[i]));
        if (area(c[i]) > area(c[best])) best = i;
    }
    printf("%d\n", best + 1);
    return 0;
}
