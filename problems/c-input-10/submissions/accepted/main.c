#include <stdio.h>

int main(void) {
    char line[256];
    fgets(line, sizeof line, stdin);
    int len = 0;
    while (line[len] != '\0' && line[len] != '\n') len++;
    printf("%d\n", len);
    return 0;
}
