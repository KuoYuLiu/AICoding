#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        char name[16];
        int a, b, c;
        scanf("%15s %d %d %d", name, &a, &b, &c);
        printf("%-8s%4d%4d%4d%7.1f\n", name, a, b, c, (a + b + c) / 3.0);
    }
    return 0;
}
