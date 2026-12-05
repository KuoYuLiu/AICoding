#include <stdio.h>

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int tmp = a;
    a = b;
    b = c;
    c = tmp;
    printf("%d %d %d\n", a, b, c);
    return 0;
}
