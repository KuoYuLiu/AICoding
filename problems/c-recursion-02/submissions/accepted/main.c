#include <stdio.h>

int sumTo(int n) {
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\n", sumTo(n));
    return 0;
}
