#include <stdio.h>

int maxOf(int a[], int n) {
    if (n == 1) return a[0];
    int m = maxOf(a, n - 1);
    return a[n - 1] > m ? a[n - 1] : m;
}

long long sumOf(int a[], int n) {
    if (n == 0) return 0;
    return a[n - 1] + sumOf(a, n - 1);
}

int main(void) {
    int n, a[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("%d %lld\n", maxOf(a, n), sumOf(a, n));
    return 0;
}
