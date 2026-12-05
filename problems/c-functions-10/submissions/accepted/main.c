#include <stdio.h>

int sum(int a[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s;
}

double average(int a[], int n) {
    return (double)sum(a, n) / n;
}

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("%d %.2f\n", sum(a, n), average(a, n));
    return 0;
}
