#include <stdio.h>

int main(void) {
    int n, k, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &k);
    if (k >= 1 && k <= n) printf("%d\n", a[k - 1]);
    else printf("out of range\n");
    return 0;
}
