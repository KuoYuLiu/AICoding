#include <stdio.h>

void addAll(int *a, int n, int k) {
    for (int i = 0; i < n; i++) *(a + i) += k;
}

int main(void) {
    int n, a[100], k;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &k);
    addAll(a, n, k);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%d\n", *(a + 2));
    return 0;
}
