#include <stdio.h>

int main(void) {
    int n, a[100], v, k = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &v);
    for (int i = 0; i < n; i++)
        if (a[i] != v) a[k++] = a[i];
    if (k == 0) printf("empty");
    for (int i = 0; i < k; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%d\n", k);
    return 0;
}
