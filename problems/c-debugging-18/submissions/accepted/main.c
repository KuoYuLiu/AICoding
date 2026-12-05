#include <stdio.h>

int main(void) {
    long long n, mx;
    int steps = 0;
    scanf("%lld", &n);
    mx = n;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        if (n > mx) mx = n;
        steps++;
    }
    printf("%d %lld\n", steps, mx);
    return 0;
}
