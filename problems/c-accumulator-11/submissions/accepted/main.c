#include <stdio.h>

int main(void) {
    long long a, d, t, total = 0;
    int day = 0;
    scanf("%lld %lld %lld", &a, &d, &t);
    while (total < t) {
        day++;
        total += a + (day - 1) * d;
    }
    printf("%d %lld\n", day, total);
    return 0;
}
