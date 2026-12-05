#include <stdio.h>

int main(void) {
    int a, b, count = 0;
    long long sum = 0;
    scanf("%d %d", &a, &b);
    for (int n = a; n <= b; n++) {
        if (n < 2) continue;
        int prime = 1;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                prime = 0;
                break;
            }
        }
        if (prime) {
            count++;
            sum += n;
        }
    }
    printf("%d %lld\n", count, sum);
    return 0;
}
