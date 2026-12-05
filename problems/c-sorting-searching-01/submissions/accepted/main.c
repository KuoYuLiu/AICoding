#include <stdio.h>

int linearSearch(int a[], int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i + 1;
    return -1;
}

int main(void) {
    int n, a[100], x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &x);
    printf("%d\n", linearSearch(a, n, x));
    return 0;
}
