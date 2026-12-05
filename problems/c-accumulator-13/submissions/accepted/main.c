#include <stdio.h>

int main(void) {
    int n;
    long long x, first, second = 0;
    int has = 0;
    scanf("%d %lld", &n, &first);
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        if (x > first) {
            second = first;
            first = x;
            has = 1;
        } else if (x < first && (!has || x > second)) {
            second = x;
            has = 1;
        }
    }
    if (has) printf("%lld\n", second);
    else printf("none\n");
    return 0;
}
