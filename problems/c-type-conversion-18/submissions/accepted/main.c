#include <stdio.h>

int main(void) {
    int b1, b2;
    char s[80];
    scanf("%d %79s %d", &b1, s, &b2);
    unsigned long long v = 0;
    for (int i = 0; s[i]; i++) {
        int d = s[i] <= '9' ? s[i] - '0' : s[i] - 'A' + 10;
        v = v * b1 + d;
    }
    if (v == 0) {
        printf("0\n");
        return 0;
    }
    char out[80];
    int len = 0;
    while (v > 0) {
        int d = (int) (v % b2);
        out[len++] = (char) (d < 10 ? '0' + d : 'A' + d - 10);
        v /= b2;
    }
    for (int i = len - 1; i >= 0; i--) printf("%c", out[i]);
    printf("\n");
    return 0;
}
