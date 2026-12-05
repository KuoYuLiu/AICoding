#include <stdio.h>

long long power(int b, int e) {
    if (e == 0) return 1;
    return b * power(b, e - 1);
}

int main(void) {
    int b, e;
    scanf("%d %d", &b, &e);
    printf("%lld\n", power(b, e));
    return 0;
}
