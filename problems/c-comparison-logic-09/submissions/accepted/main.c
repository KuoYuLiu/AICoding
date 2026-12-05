#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf((b != 0 && a % b == 0) ? "divisible\n" : "no\n");
    return 0;
}
