#include <stdio.h>

int main(void) {
    int a, b, x, d;
    scanf("%d %d %d %d", &a, &b, &x, &d);
    printf((a <= d && x <= b) ? "overlap\n" : "separate\n");
    return 0;
}
