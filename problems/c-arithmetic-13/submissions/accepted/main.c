#include <stdio.h>

int main(void) {
    int y;
    scanf("%d", &y);
    int leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    printf(leap ? "leap\n" : "common\n");
    return 0;
}
