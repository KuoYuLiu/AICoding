#include <stdio.h>

int main(void) {
    long long income;
    scanf("%lld", &income);
    double tax;
    if (income <= 560000) tax = income * 0.05;
    else if (income <= 1260000) tax = 28000 + (income - 560000) * 0.12;
    else if (income <= 2520000) tax = 112000 + (income - 1260000) * 0.20;
    else tax = 364000 + (income - 2520000) * 0.30;
    printf("%lld\n", (long long) (tax + 0.5));
    return 0;
}
