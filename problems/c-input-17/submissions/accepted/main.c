#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int total = 0;
    for (int i = 0; i < n; i++) {
        int h1, m1, h2, m2;
        scanf("%d:%d-%d:%d", &h1, &m1, &h2, &m2);
        total += (h2 * 60 + m2) - (h1 * 60 + m1);
    }
    printf("%d\n", total);
    return 0;
}
