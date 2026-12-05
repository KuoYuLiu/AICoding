#include <stdio.h>

int main(void) {
    int h1, m1, h2, m2;
    scanf("%d %d %d %d", &h1, &m1, &h2, &m2);
    if (h1 < h2 || (h1 == h2 && m1 < m2)) printf("earlier\n");
    else if (h1 == h2 && m1 == m2) printf("same\n");
    else printf("later\n");
    return 0;
}
