#include <stdio.h>

int main(void) {
    static int seen[100001];
    int n, x;
    scanf("%d", &n);
    for (int i = 0; i < n - 1; i++) {
        scanf("%d", &x);
        seen[x] = 1;
    }
    for (int v = 1; v <= n; v++)
        if (!seen[v]) printf("%d\n", v);
    return 0;
}
