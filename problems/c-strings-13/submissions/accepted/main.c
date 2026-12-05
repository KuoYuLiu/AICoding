#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[202], t[202];
    int n = 0;
    fgets(line, sizeof line, stdin);
    for (int i = 0; line[i] != '\0'; i++)
        if (isalpha((unsigned char)line[i])) t[n++] = (char)tolower((unsigned char)line[i]);
    int ok = 1;
    for (int i = 0, j = n - 1; i < j; i++, j--)
        if (t[i] != t[j]) ok = 0;
    printf(ok ? "yes\n" : "no\n");
    return 0;
}
