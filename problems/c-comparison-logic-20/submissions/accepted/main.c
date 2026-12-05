#include <stdio.h>

int main(void) {
    char s[32];
    scanf("%31s", s);
    int codes[26] = {10, 11, 12, 13, 14, 15, 16, 17, 34, 18, 19, 20, 21, 22, 35, 23, 24, 25, 26, 27, 28, 29, 32, 30, 31, 33};
    int len = 0;
    while (s[len]) len++;
    int ok = len == 10 && s[0] >= 'A' && s[0] <= 'Z' && (s[1] == '1' || s[1] == '2');
    for (int i = 1; ok && i < 10; i++) {
        if (s[i] < '0' || s[i] > '9') ok = 0;
    }
    if (ok) {
        int code = codes[s[0] - 'A'];
        int weights[9] = {8, 7, 6, 5, 4, 3, 2, 1, 1};
        int sum = code / 10 + code % 10 * 9;
        for (int i = 1; i < 10; i++) sum += (s[i] - '0') * weights[i - 1];
        ok = sum % 10 == 0;
    }
    printf(ok ? "valid\n" : "invalid\n");
    return 0;
}
