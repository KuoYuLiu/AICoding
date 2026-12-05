#include <stdio.h>

int main(void) {
    int n, s, sum = 0, best = -1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &s);
        sum += s;
        if (s > best) best = s;
    }
    printf("%.2f %d\n", (double)sum / n, best);
    return 0;
}
