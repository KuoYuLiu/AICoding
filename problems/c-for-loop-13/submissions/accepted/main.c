#include <stdio.h>

int main(void) {
    int n, first = 1;
    scanf("%d", &n);
    for (int x = 2; x <= n; x++) {
        int prime = 1;
        for (int d = 2; d * d <= x; d++) {
            if (x % d == 0) {
                prime = 0;
                break;
            }
        }
        if (prime) {
            printf(first ? "%d" : " %d", x);
            first = 0;
        }
    }
    printf("\n");
    return 0;
}
