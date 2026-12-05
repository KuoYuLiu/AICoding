#include <stdio.h>
#include <string.h>

struct Frac {
    int num, den;
};

int main(void) {
    struct Frac x, y, z;
    scanf("%d %d %d %d", &x.num, &x.den, &y.num, &y.den);
    z.num = x.num * y.den + y.num * x.den;
    z.den = x.den * y.den;
    if (z.den < 0) {
        z.den = -z.den;
        z.num = -z.num;
    }
    int a = z.num < 0 ? -z.num : z.num, b = z.den;
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    if (a == 0) a = 1;
    printf("%d/%d\n", z.num / a, z.den / a);
    return 0;
}
