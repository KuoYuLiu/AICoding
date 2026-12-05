#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[202];
    int cnt[26] = {0};
    fgets(line, sizeof line, stdin);
    for (int i = 0; line[i] != '\0'; i++)
        if (isalpha((unsigned char)line[i])) cnt[tolower((unsigned char)line[i]) - 'a']++;
    for (int c = 0; c < 26; c++)
        if (cnt[c] > 0) printf("%c %d\n", 'a' + c, cnt[c]);
    return 0;
}
