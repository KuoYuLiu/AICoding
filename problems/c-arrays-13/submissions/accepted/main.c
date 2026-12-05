#include <stdio.h>

int main(void) {
    static int cnt[1001];
    int n, x, best = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        cnt[x]++;
    }
    for (int v = 1; v <= 1000; v++)
        if (cnt[v] > cnt[best]) best = v;
    printf("%d %d\n", best, cnt[best]);
    return 0;
}
