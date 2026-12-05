#include <stdio.h>

int main(void) {
    int n, a[100];
    long long k;
    scanf("%d %lld", &n, &k);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int s = (int)(k % n);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[(i - s + n) % n]);
    printf("\n");
    return 0;
}
