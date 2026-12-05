#include <stdio.h>

int main(void) {
    char s[16];
    scanf("%15s", s);
    long long value = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        int d;
        if (c >= '0' && c <= '9') d = c - '0';
        else if (c >= 'a' && c <= 'f') d = c - 'a' + 10;
        else d = c - 'A' + 10;
        value = value * 16 + d;
    }
    printf("%lld\n", value);
    return 0;
}
