#include <stdio.h>

int main(void) {
    int n, on = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int a, b;
        scanf("%d %d", &a, &b);
        int light = a != b;
        on += light;
        printf("%d\n", light);
    }
    printf("%d\n", on);
    return 0;
}
