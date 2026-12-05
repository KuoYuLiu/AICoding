#include <stdio.h>

int main(void) {
    int x, lo = 1, hi = 1000, first = 1;
    scanf("%d", &x);
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        printf(first ? "%d" : " %d", mid);
        first = 0;
        if (mid == x) break;
        if (mid > x) hi = mid - 1;
        else lo = mid + 1;
    }
    printf("\n");
    return 0;
}
