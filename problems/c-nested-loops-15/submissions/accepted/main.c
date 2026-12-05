#include <stdio.h>

int main(void) {
    int n, found = 0;
    scanf("%d", &n);
    for (int x = 2; found < n; x++) {
        int prime = 1;
        for (int d = 2; d * d <= x; d++)
            if (x % d == 0) {
                prime = 0;
                break;
            }
        if (prime) {
            found++;
            printf(found % 10 == 1 ? "%d" : " %d", x);
            if (found % 10 == 0 || found == n) printf("\n");
        }
    }
    return 0;
}
