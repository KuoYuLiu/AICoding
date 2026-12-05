#include <stdio.h>

int main(void) {
    char w[64], best[64] = "";
    int count = 0, bestLen = 0;
    while (scanf("%63s", w) == 1) {
        count++;
        int len = 0;
        while (w[len]) len++;
        if (len > bestLen) {
            bestLen = len;
            sprintf(best, "%s", w);
        }
    }
    printf("%d %d %s\n", count, bestLen, best);
    return 0;
}
