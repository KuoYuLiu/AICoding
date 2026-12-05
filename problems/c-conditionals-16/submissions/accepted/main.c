#include <stdio.h>

int main(void) {
    int n, a = 0, b = 0, x = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int h;
        scanf("%d", &h);
        if (h < 150) a++;
        else if (h < 170) b++;
        else x++;
    }
    printf("%d %d %d\n", a, b, x);
    if (a >= b && a >= x) printf("A\n");
    else if (b >= x) printf("B\n");
    else printf("C\n");
    return 0;
}
