#include <stdio.h>

int main(void) {
    int n, prev, x, cur = 1, best = 1;
    scanf("%d %d", &n, &prev);
    for (int i = 1; i < n; i++) {
        scanf("%d", &x);
        cur = x > prev ? cur + 1 : 1;
        if (cur > best) best = cur;
        prev = x;
    }
    printf("%d\n", best);
    return 0;
}
