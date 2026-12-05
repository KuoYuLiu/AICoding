#include <stdio.h>

int main(void) {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    int steps = 0;
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
        steps++;
    }
    printf("%lld %d\n", a, steps);
    return 0;
}
