#include <stdio.h>

int main(void) {
    int x;
    scanf("%d", &x);
    printf((x >= 1 && x <= 100) ? "yes\n" : "no\n");
    return 0;
}
