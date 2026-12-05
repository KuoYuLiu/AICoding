#include <stdio.h>

int main(void) {
    int lo, hi;
    scanf("%d %d", &lo, &hi);
    int mid = lo + (hi - lo) / 2;
    printf("%d\n", mid);
    return 0;
}
