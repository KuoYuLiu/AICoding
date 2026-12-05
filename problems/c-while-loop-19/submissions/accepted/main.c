#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    while (n-- > 0) {
        long long x;
        scanf("%lld", &x);
        int steps = 0;
        while (x != 1 && x != 4) {
            long long s = 0;
            while (x > 0) {
                s += (x % 10) * (x % 10);
                x /= 10;
            }
            x = s;
            steps++;
        }
        printf("%s %d\n", x == 1 ? "happy" : "unhappy", steps);
    }
    return 0;
}
