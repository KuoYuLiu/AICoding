#include <math.h>
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    double s = 0;
    for (int i = 2; i <= n; i++) s += log10(i);
    printf("%d\n", (int) floor(s) + 1);
    return 0;
}
