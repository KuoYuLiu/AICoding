#include <stdio.h>

int main(void) {
    int n, x, best, worst;
    scanf("%d %d", &n, &x);
    best = worst = x;
    for (int i = 1; i < n; i++) {
        scanf("%d", &x);
        if (x > best) best = x;
        if (x < worst) worst = x;
    }
    printf("%d %d\n", best, worst);
    return 0;
}
