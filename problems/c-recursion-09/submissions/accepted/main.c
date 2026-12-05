#include <stdio.h>

void toBin(int n) {
    if (n < 2) {
        printf("%d", n);
        return;
    }
    toBin(n / 2);
    printf("%d", n % 2);
}

int main(void) {
    int q, n;
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &n);
        toBin(n);
        printf("\n");
    }
    return 0;
}
