#include <stdio.h>
#include <string.h>

struct Date {
    int y, m, d;
};

struct Emp {
    char name[31];
    struct Date birth;
};

int main(void) {
    struct Emp e[50];
    int n, old = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%30s %d %d %d", e[i].name, &e[i].birth.y, &e[i].birth.m, &e[i].birth.d);
        struct Date a = e[i].birth, b = e[old].birth;
        if (a.y * 10000 + a.m * 100 + a.d < b.y * 10000 + b.m * 100 + b.d) old = i;
    }
    printf("%s %04d-%02d-%02d\n", e[old].name, e[old].birth.y, e[old].birth.m, e[old].birth.d);
    return 0;
}
