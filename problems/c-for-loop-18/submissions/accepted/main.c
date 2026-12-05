#include <stdio.h>

int main(void) {
    long long a, d, r;
    int n;
    scanf("%lld %d %lld %lld", &a, &n, &d, &r);
    long long s1 = 0, s2 = 0, term = a;
    for (int i = 0; i < n; i++) {
        long long t = a + i * d;
        s1 += t;
        printf(i == 0 ? "%lld" : " %lld", t);
    }
    printf("\n");
    for (int i = 0; i < n; i++) {
        s2 += term;
        printf(i == 0 ? "%lld" : " %lld", term);
        term *= r;
    }
    printf("\n%lld %lld\n", s1, s2);
    return 0;
}
