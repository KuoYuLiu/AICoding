#include <stdio.h>

int main(void) {
    int n, count = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        if (n % i == 0) {
            printf(count == 0 ? "%d" : " %d", i);
            count++;
        }
    }
    printf("\n%d\n", count);
    return 0;
}
