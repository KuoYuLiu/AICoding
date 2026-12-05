#include <stdio.h>

int main(void) {
    int n, x;
    long long prod = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        prod *= x;
    }
    printf("%lld\n", prod);
    return 0;
}
