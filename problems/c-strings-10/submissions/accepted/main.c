#include <stdio.h>
#include <string.h>

int main(void) {
    int k;
    char line[202];
    scanf("%d ", &k);
    fgets(line, sizeof line, stdin);
    for (int i = 0; line[i] != '\0'; i++) {
        char c = line[i];
        if (c >= 'a' && c <= 'z') line[i] = (char)('a' + (c - 'a' + k) % 26);
        else if (c >= 'A' && c <= 'Z') line[i] = (char)('A' + (c - 'A' + k) % 26);
    }
    printf("%s", line);
    return 0;
}
