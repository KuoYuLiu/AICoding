#include <stdio.h>

void minmax(int a[], int n, int *mn, int *mx) {
    *mn = *mx = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < *mn) *mn = a[i];
        if (a[i] > *mx) *mx = a[i];
    }
}

int main(void) {
    int n, a[100], mn, mx;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    minmax(a, n, &mn, &mx);
    printf("%d %d\n", mn, mx);
    return 0;
}
