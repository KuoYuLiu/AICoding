#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    unsigned int small = (unsigned int) n * n * n;
    long long big = (long long) n * n * n;
    printf("%d %lld\n", (int) small, big);
    return 0;
}
