#include <stdio.h>

int main(void) {
    int a, b, x;
    scanf("%d %d %d", &a, &b, &x);
    if (a == b && b == x) printf("all\n");
    else if (a == b || b == x || a == x) printf("two\n");
    else printf("none\n");
    return 0;
}
