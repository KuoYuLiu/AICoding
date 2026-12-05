#include <stdio.h>

int main(void) {
    int w;
    long long d;
    scanf("%d %lld", &w, &d);
    printf("%lld\n", ((w + d) % 7 + 7) % 7);
    return 0;
}
