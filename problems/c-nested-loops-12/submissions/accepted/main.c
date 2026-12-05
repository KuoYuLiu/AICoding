#include <stdio.h>

int main(void) {
    int n, first = 1;
    scanf("%d", &n);
    for (int x = 2; x <= n; x++) {
        int s = 0;
        for (int d = 1; d < x; d++)
            if (x % d == 0) s += d;
        if (s == x) {
            printf(first ? "%d" : " %d", x);
            first = 0;
        }
    }
    printf(first ? "none\n" : "\n");
    return 0;
}
