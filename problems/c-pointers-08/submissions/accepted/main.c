#include <stdio.h>

void order(int *a, int *b) {
    if (*a > *b) {
        int t = *a;
        *a = *b;
        *b = t;
    }
}

int main(void) {
    int x, y, z;
    scanf("%d %d %d", &x, &y, &z);
    order(&x, &y);
    order(&y, &z);
    order(&x, &y);
    printf("%d %d %d\n", x, y, z);
    return 0;
}
