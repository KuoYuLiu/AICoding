#include <stdio.h>

int main(void) {
    int n, a[1000], bi = 0, bj = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    long long best = -1;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            long long d = (long long)a[i] - a[j];
            if (d < 0) d = -d;
            if (best < 0 || d < best) {
                best = d;
                bi = i;
                bj = j;
            }
        }
    int x = a[bi], y = a[bj];
    printf("%d %d\n", x < y ? x : y, x < y ? y : x);
    return 0;
}
