#include <stdio.h>

void divmod(int a, int b, int *q, int *r) {
    *q = a / b;
    *r = a % b;
}

int main(void) {
    int a, b, q, r;
    scanf("%d %d", &a, &b);
    divmod(a, b, &q, &r);
    printf("%d %d\n", q, r);
    return 0;
}
