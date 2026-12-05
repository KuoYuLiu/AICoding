#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int prev = 0, len = 0, start = 1, bestLen = 0, bestStart = 1;
    for (int i = 1; i <= n; i++) {
        int x;
        scanf("%d", &x);
        if (i > 1 && x > prev) len++;
        else {
            len = 1;
            start = i;
        }
        if (len > bestLen) {
            bestLen = len;
            bestStart = start;
        }
        prev = x;
    }
    printf("%d %d\n", bestLen, bestStart);
    return 0;
}
