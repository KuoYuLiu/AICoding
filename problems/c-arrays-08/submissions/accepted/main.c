#include <stdio.h>

int main(void) {
    int n, a[100], b[100], same = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n; i++) scanf("%d", &b[i]);
    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%d" : " %d", a[i] + b[i]);
        if (a[i] == b[i]) same++;
    }
    printf("\n%d\n", same);
    return 0;
}
