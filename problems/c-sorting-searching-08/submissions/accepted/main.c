#include <stdio.h>

int main(void) {
    int n, x, cnt[101] = {0}, distinct = 0, first = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        cnt[x]++;
    }
    for (int v = 0; v <= 100; v++) {
        if (cnt[v] > 0) distinct++;
        for (int k = 0; k < cnt[v]; k++) {
            printf(first ? "%d" : " %d", v);
            first = 0;
        }
    }
    printf("\n%d\n", distinct);
    return 0;
}
