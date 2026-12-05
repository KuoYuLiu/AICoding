#include <stdio.h>

int main(void) {
    char line[256];
    fgets(line, sizeof line, stdin);
    int sum = 0, letters = 0;
    for (int i = 0; line[i]; i++) {
        char c = line[i];
        if (c >= '0' && c <= '9') sum += c - '0';
        else if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) letters++;
    }
    printf("%d\n%d\n", sum, letters);
    return 0;
}
