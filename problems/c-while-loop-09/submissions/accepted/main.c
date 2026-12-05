#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    int steps = 0;
    printf("%lld", n);
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        printf(" %lld", n);
        steps++;
    }
    printf("\n%d\n", steps);
    return 0;
}
