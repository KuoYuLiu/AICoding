#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[202];
    fgets(line, sizeof line, stdin);
    for (int i = 0; line[i] != '\0'; i++) {
        if (isupper((unsigned char)line[i])) line[i] = (char)tolower((unsigned char)line[i]);
        else if (islower((unsigned char)line[i])) line[i] = (char)toupper((unsigned char)line[i]);
    }
    printf("%s", line);
    return 0;
}
