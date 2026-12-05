#include <stdio.h>
#include <ctype.h>

int main(void) {
    char s[101], t[101];
    int k = 0;
    scanf("%100s", s);
    for (int i = 0; s[i] != '\0'; i++)
        if (isalpha((unsigned char)s[i])) t[k++] = s[i];
    t[k] = '\0';
    printf("%s\n%d\n", t, k);
    return 0;
}
