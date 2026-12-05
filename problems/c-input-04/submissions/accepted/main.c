#include <stdio.h>

int main(void) {
    char c;
    scanf(" %c", &c);
    if (c >= 'a' && c <= 'z') c = c - 'a' + 'A';
    printf("%c\n", c);
    return 0;
}
