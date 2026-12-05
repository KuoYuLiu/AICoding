#include <stdio.h>
#include <string.h>

const int VAL[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
const char *SYM[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

void toRoman(int n, char out[]) {
    out[0] = '\0';
    for (int i = 0; i < 13; i++)
        while (n >= VAL[i]) {
            strcat(out, SYM[i]);
            n -= VAL[i];
        }
}

int value(char c) {
    switch (c) {
    case 'I': return 1;
    case 'V': return 5;
    case 'X': return 10;
    case 'L': return 50;
    case 'C': return 100;
    case 'D': return 500;
    default: return 1000;
    }
}

int fromRoman(const char s[]) {
    int total = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        int v = value(s[i]);
        if (s[i + 1] != '\0' && v < value(s[i + 1])) total -= v;
        else total += v;
    }
    return total;
}

int main(void) {
    int q;
    char s[32];
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%31s", s);
        if (s[0] >= '0' && s[0] <= '9') {
            char out[32];
            int n = 0;
            for (int i = 0; s[i] != '\0'; i++) n = n * 10 + (s[i] - '0');
            toRoman(n, out);
            printf("%s\n", out);
        } else {
            printf("%d\n", fromRoman(s));
        }
    }
    return 0;
}
