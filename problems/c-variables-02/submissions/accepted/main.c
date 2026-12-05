#include <stdio.h>

int main(void) {
    int x;
    scanf("%d", &x);
    int y = x;
    x = x * 2;
    printf("%d %d\n", x, y);
    return 0;
}
