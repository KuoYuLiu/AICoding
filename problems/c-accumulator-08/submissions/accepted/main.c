#include <stdio.h>

int main(void) {
    int n, x, pos = 0, neg = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (x > 0) pos += x;
        else if (x < 0) neg += x;
    }
    printf("%d %d\n", pos, neg);
    return 0;
}
