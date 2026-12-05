#include <stdio.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    int out[1001] = {0};
    int left = n, pos = 0, count = 0;
    while (left > 0) {
        pos = pos % n + 1;
        if (out[pos]) continue;
        count++;
        if (count == k) {
            out[pos] = 1;
            printf(left == n ? "%d" : " %d", pos);
            left--;
            count = 0;
        }
    }
    printf("\n");
    return 0;
}
