#include <stdio.h>

int main(void) {
    static int a[100000];
    int n, q, x;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &x);
        int lo = 0, hi = n - 1, found = 0, steps = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            steps++;
            if (a[mid] == x) {
                found = 1;
                break;
            }
            if (a[mid] < x) lo = mid + 1;
            else hi = mid - 1;
        }
        printf("%s %d\n", found ? "yes" : "no", steps);
    }
    return 0;
}
