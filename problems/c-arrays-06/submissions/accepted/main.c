#include <stdio.h>

int main(void) {
    int n, x, cnt[7] = {0};
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        cnt[x]++;
    }
    for (int d = 1; d <= 6; d++) printf("%d: %d\n", d, cnt[d]);
    return 0;
}
