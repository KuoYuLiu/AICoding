#include <stdio.h>

int main(void) {
    int m;
    scanf("%d", &m);
    int c50 = m / 50;
    m = m % 50;
    int c10 = m / 10;
    m = m % 10;
    int c5 = m / 5;
    int c1 = m % 5;
    printf("%d %d %d %d\n", c50, c10, c5, c1);
    return 0;
}
