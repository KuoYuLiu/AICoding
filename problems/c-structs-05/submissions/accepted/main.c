#include <stdio.h>
#include <string.h>

struct Time {
    int h, m, s;
};

int main(void) {
    struct Time a, b, c;
    scanf("%d %d %d %d %d %d", &a.h, &a.m, &a.s, &b.h, &b.m, &b.s);
    int total = (a.h + b.h) * 3600 + (a.m + b.m) * 60 + a.s + b.s;
    c.h = total / 3600;
    c.m = total / 60 % 60;
    c.s = total % 60;
    printf("%d:%02d:%02d\n", c.h, c.m, c.s);
    return 0;
}
