#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    if (n == 0) {
        printf("0\n");
        return 0;
    }
    char bits[40];
    int len = 0;
    while (n > 0) {
        bits[len++] = (char) ('0' + n % 2);
        n /= 2;
    }
    for (int i = len - 1; i >= 0; i--) printf("%c", bits[i]);
    printf("\n");
    return 0;
}
