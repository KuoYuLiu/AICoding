#include <stdio.h>

int main(void) {
    double m, r, t, money = 0;
    scanf("%lf %lf %lf", &m, &r, &t);
    int months = 0;
    while (money < t) {
        money = (money + m) * (1 + r / 1200);
        months++;
    }
    printf("%d %.2f\n", months, money);
    return 0;
}
