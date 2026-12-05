#include <stdio.h>

int main(void) {
    int x, count = 0;
    long long sum = 0;
    while (scanf("%d", &x) == 1 && x != 0) {
        count++;
        sum += x;
    }
    printf("%d %lld\n", count, sum);
    return 0;
}
