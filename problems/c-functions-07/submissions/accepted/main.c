#include <stdio.h>

int addTen(int x) {
    x += 10;
    return x;
}

int main(void) {
    int a, b;
    scanf("%d", &a);
    b = addTen(a);
    printf("%d %d\n", a, b);
    return 0;
}
