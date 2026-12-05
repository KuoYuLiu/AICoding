#include <stdio.h>

int main(void) {
    char s[16];
    scanf("%15s", s);
    long long value = 0;
    for (int i = 0; s[i]; i++) {
        value = value * 10 + (s[i] - '0');
    }
    printf("%lld\n", value + 1);
    return 0;
}
