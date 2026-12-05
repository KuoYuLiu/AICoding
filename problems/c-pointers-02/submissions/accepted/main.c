#include <stdio.h>

int main(void) {
    int x;
    int *p = &x;
    scanf("%d", &x);
    *p = *p * 3 + 1;
    printf("%d %d\n", x, *p);
    return 0;
}
