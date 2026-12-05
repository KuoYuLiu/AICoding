#include <stdio.h>

int main(void) {
    int n, count = 0;
    long long sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++)
        if (i % 3 == 0 || i % 5 == 0) {
            sum += i;
            count++;
        }
    printf("%lld %d\n", sum, count);
    return 0;
}
