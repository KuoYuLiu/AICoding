#include <math.h>
#include <stdio.h>

int main(void) {
    int x, y, z;
    scanf("%d %d %d", &x, &y, &z);
    double d = (double) y * y - 4.0 * x * z;
    if (d < 0) {
        printf("no real root\n");
    } else if (d == 0) {
        printf("%.2f\n", -y / (2.0 * x) + 0.0);
    } else {
        double r1 = (-y + sqrt(d)) / (2.0 * x);
        double r2 = (-y - sqrt(d)) / (2.0 * x);
        if (r1 < r2) {
            double tmp = r1;
            r1 = r2;
            r2 = tmp;
        }
        printf("%.2f %.2f\n", r1, r2);
    }
    return 0;
}
