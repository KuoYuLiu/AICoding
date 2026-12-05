#include <stdio.h>

int main(void) {
    int a, b, count = 0;
    scanf("%d %d", &a, &b);
    int x = a;
    while (x <= b) {
        int has7 = x % 7 == 0, y = x;
        while (!has7 && y > 0) {
            if (y % 10 == 7) has7 = 1;
            y /= 10;
        }
        count += has7;
        x++;
    }
    printf("%d\n", count);
    return 0;
}
