#include <stdio.h>

int main(void) {
    int n, found = 0;
    scanf("%d", &n);
    for (int x = 2; x <= n; x++) {
        int sum = 1;
        for (int d = 2; d * d <= x; d++) {
            if (x % d == 0) {
                sum += d;
                if (d != x / d) sum += x / d;
            }
        }
        if (sum == x) {
            printf("%d\n", x);
            found = 1;
        }
    }
    if (!found) printf("none\n");
    return 0;
}
