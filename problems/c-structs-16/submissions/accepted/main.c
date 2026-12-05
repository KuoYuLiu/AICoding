#include <stdio.h>
#include <string.h>
#include <string.h>

struct Course {
    char code[11];
    char name[41];
    int credit;
};

int main(void) {
    struct Course c[50];
    int n, k, total = 0;
    char code[11];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%10s %40s %d", c[i].code, c[i].name, &c[i].credit);
    scanf("%d", &k);
    for (int j = 0; j < k; j++) {
        scanf("%10s", code);
        int f = -1;
        for (int i = 0; i < n; i++)
            if (strcmp(c[i].code, code) == 0) f = i;
        if (f < 0) printf("unknown %s\n", code);
        else {
            printf("%s\n", c[f].name);
            total += c[f].credit;
        }
    }
    printf("%d\n", total);
    return 0;
}
