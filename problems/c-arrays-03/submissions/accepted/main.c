#include <stdio.h>

int main(void) {
    int n, a[100], sum = 0, first = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
        sum += a[i];
    }
    for (int i = 0; i < n; i++)
        if (a[i] * n > sum) {
            printf(first ? "%d" : " %d", a[i]);
            first = 0;
        }
    printf(first ? "none\n" : "\n");
    return 0;
}
