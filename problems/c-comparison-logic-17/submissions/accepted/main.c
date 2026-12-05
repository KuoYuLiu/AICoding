#include <stdio.h>

int main(void) {
    int n, wa = 0, wb = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        char a, b;
        scanf(" %c %c", &a, &b);
        if (a == b) {
            printf("draw\n");
        } else if ((a == 'R' && b == 'S') || (a == 'S' && b == 'P') || (a == 'P' && b == 'R')) {
            printf("A\n");
            wa++;
        } else {
            printf("B\n");
            wb++;
        }
    }
    printf("%d:%d\n", wa, wb);
    return 0;
}
