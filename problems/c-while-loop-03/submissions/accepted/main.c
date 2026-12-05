#include <stdio.h>

int main(void) {
    long long money, d;
    scanf("%lld %lld", &money, &d);
    long long days = 0;
    while (money >= d) {
        money -= d;
        days++;
    }
    printf("%lld %lld\n", days, money);
    return 0;
}
