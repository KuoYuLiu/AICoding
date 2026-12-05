#include <stdio.h>

int main(void) {
    int n, x, sum = 0, pos = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        sum += x;
        if (x > 0) pos++;
    }
    printf("%d %d\n", sum, pos);
    return 0;
}
