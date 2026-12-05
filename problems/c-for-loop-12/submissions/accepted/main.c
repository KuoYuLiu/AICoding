#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long a = 1, b = 1;
    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%lld" : " %lld", a);
        long long t = a + b;
        a = b;
        b = t;
    }
    printf("\n");
    return 0;
}
