#include <stdio.h>

int main(void) {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    int hours = 0;
    while (a < b) {
        a *= 2;
        hours++;
    }
    printf("%d\n", hours);
    return 0;
}
