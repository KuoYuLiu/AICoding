#include <stdio.h>
#include <string.h>

int main(void) {
    char x[105], y[105];
    int d[105] = {0};
    scanf("%104s %104s", x, y);
    int lx = (int)strlen(x), ly = (int)strlen(y);
    int len = lx > ly ? lx : ly;
    for (int i = 0; i < len; i++) {
        int s = d[i];
        if (i < lx) s += x[lx - 1 - i] - '0';
        if (i < ly) s += y[ly - 1 - i] - '0';
        d[i] = s % 10;
        d[i + 1] = s / 10;
    }
    if (d[len] > 0) len++;
    for (int i = len - 1; i >= 0; i--) printf("%d", d[i]);
    printf("\n");
    return 0;
}
