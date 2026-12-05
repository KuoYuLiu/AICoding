#include <stdio.h>

int main(void) {
    int h1, m1, s1, h2, m2, s2;
    scanf("%d:%d:%d %d:%d:%d", &h1, &m1, &s1, &h2, &m2, &s2);
    int a = h1 * 3600 + m1 * 60 + s1;
    int b = h2 * 3600 + m2 * 60 + s2;
    int d = (b - a + 86400) % 86400;
    printf("%02d:%02d:%02d\n", d / 3600, d % 3600 / 60, d % 60);
    return 0;
}
