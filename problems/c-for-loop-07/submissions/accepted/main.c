#include <stdio.h>

int main(void) {
    char c;
    scanf(" %c", &c);
    for (char ch = 'a'; ch <= c; ch++) printf("%c", ch);
    printf("\n");
    for (char ch = c; ch >= 'a'; ch--) printf("%c", ch);
    printf("\n");
    return 0;
}
