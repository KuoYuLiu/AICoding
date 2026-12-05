#include <stdio.h>

int digitSum(long long n) {
    if (n < 10) return (int)n;
    return (int)(n % 10) + digitSum(n / 10);
}

int digitalRoot(long long n) {
    if (n < 10) return (int)n;
    return digitalRoot(digitSum(n));
}

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%d\n%d\n", digitSum(n), digitalRoot(n));
    return 0;
}
