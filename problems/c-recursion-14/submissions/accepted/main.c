#include <stdio.h>

int n, a[20];

int count(int i, int remain) {
    if (remain == 0) return 1;
    if (i == n || remain < 0) return 0;
    return count(i + 1, remain - a[i]) + count(i + 1, remain);
}

int main(void) {
    int t;
    scanf("%d %d", &n, &t);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("%d\n", count(0, t));
    return 0;
}
