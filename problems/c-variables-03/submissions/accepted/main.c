#include <stdio.h>

int main(void) {
    int w, h;
    scanf("%d %d", &w, &h);
    int area = w * h;
    int perimeter = 2 * (w + h);
    printf("%d %d\n", area, perimeter);
    return 0;
}
