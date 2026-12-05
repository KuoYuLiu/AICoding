#include <stdio.h>

int factor(int n, int p[], int e[]) {
    int k = 0;
    for (int d = 2; (long long)d * d <= n; d++) {
        if (n % d != 0) continue;
        p[k] = d;
        e[k] = 0;
        while (n % d == 0) {
            n /= d;
            e[k]++;
        }
        k++;
    }
    if (n > 1) {
        p[k] = n;
        e[k++] = 1;
    }
    return k;
}

int main(void) {
    int n, p[32], e[32];
    scanf("%d", &n);
    int k = factor(n, p, e);
    for (int i = 0; i < k; i++) {
        if (i > 0) printf(" * ");
        printf("%d", p[i]);
        if (e[i] > 1) printf("^%d", e[i]);
    }
    printf("\n");
    return 0;
}
