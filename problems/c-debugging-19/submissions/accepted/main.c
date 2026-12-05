#include <stdio.h>
#include <ctype.h>

int main(void) {
    int q;
    char s[64];
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%63s", s);
        int i = 0, neg = 0, ok = 1;
        long long v = 0;
        if (s[0] == '+' || s[0] == '-') {
            neg = s[0] == '-';
            i = 1;
        }
        if (s[i] == '\0') ok = 0;
        for (; s[i] != '\0' && ok; i++) {
            if (!isdigit((unsigned char)s[i])) ok = 0;
            else {
                v = v * 10 + (s[i] - '0');
                if (v > 2147483648LL) ok = 0;
            }
        }
        if (neg) v = -v;
        if (ok && v > 2147483647LL) ok = 0;
        if (ok) printf("ok %lld\n", v);
        else printf("invalid\n");
    }
    return 0;
}
