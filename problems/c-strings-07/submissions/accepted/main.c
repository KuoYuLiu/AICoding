#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[202];
    int count = 0;
    fgets(line, sizeof line, stdin);
    for (int i = 0; line[i] != '\0'; i++) {
        char c = (char)tolower((unsigned char)line[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
    }
    printf("%d\n", count);
    return 0;
}
