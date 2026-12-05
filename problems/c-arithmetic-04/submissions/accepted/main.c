#include <stdio.h>

int main(void) {
    int top, bottom, h;
    scanf("%d %d %d", &top, &bottom, &h);
    printf("%.1f\n", (top + bottom) * h / 2.0);
    return 0;
}
