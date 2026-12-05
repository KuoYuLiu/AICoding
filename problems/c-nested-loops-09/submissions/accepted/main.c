#include <stdio.h>

int main(void) {
    int n, k, a[100], found = 0;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] + a[j] == k) {
                printf("%d %d\n", a[i], a[j]);
                found = 1;
            }
    if (!found) printf("none\n");
    return 0;
}
