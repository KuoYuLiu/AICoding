#include <stdio.h>

int main(void) {
    int n;
    long long ways = 0;
    scanf("%d", &n);
    for (int a = 0; a * 50 <= n; a++)
        for (int b = 0; a * 50 + b * 10 <= n; b++)
            for (int c = 0; a * 50 + b * 10 + c * 5 <= n; c++)
                ways++;
    printf("%lld\n", ways);
    return 0;
}
