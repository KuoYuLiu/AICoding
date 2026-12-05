#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long fact = 1;
    for (int i = 1; i <= n; i++) {
        fact *= i;
        printf("%d! = %lld\n", i, fact);
    }
    return 0;
}
