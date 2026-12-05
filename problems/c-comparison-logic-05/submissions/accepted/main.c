#include <stdio.h>

int main(void) {
    long long a, b, x;
    scanf("%lld %lld %lld", &a, &b, &x);
    printf((a + b > x && a + x > b && b + x > a) ? "yes\n" : "no\n");
    return 0;
}
