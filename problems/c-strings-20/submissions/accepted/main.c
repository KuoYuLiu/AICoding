#include <stdio.h>
#include <string.h>

int main(void) {
    char s[1001];
    int last[26], best = 0, bestStart = 0, start = 0;
    scanf("%1000s", s);
    for (int c = 0; c < 26; c++) last[c] = -1;
    for (int i = 0; s[i] != '\0'; i++) {
        int c = s[i] - 'a';
        if (last[c] >= start) start = last[c] + 1;
        last[c] = i;
        if (i - start + 1 > best) {
            best = i - start + 1;
            bestStart = start;
        }
    }
    printf("%d\n%.*s\n", best, best, s + bestStart);
    return 0;
}
