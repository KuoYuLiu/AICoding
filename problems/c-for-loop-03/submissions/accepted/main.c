#include <stdio.h>

int main(void) {
    int k;
    scanf("%d", &k);
    for (int i = 1; i <= 9; i++) printf("%d x %d = %d\n", k, i, k * i);
    return 0;
}
