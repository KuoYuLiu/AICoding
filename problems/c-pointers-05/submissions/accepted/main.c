#include <stdio.h>

int main(void) {
    int n, a[100], sum = 0, first = 1;
    scanf("%d", &n);
    for (int *p = a; p < a + n; p++) scanf("%d", p);
    for (int *p = a; p < a + n; p++) sum += *p;
    printf("%d\n", sum);
    for (int *p = a; p < a + n; p++)
        if (*p % 2 == 0) {
            printf(first ? "%d" : " %d", *p);
            first = 0;
        }
    printf(first ? "none\n" : "\n");
    return 0;
}
