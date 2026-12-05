#include <stdio.h>

int main(void) {
    int n, x, ok = 0, bad = 0;
    long long sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        scanf("%d", &x);
        if (x < -50 || x > 60) {
            if (bad == 0) bad = i;
            continue;
        }
        ok++;
        sum += x;
    }
    printf("%d\n", ok);
    if (ok == 0) printf("N/A\n");
    else printf("%.1f\n", (double)sum / ok);
    printf("%d\n", bad);
    return 0;
}
