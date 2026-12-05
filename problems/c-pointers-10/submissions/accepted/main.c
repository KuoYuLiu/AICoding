#include <stdio.h>

char *findChar(char *s, char c) {
    for (; *s != '\0'; s++)
        if (*s == c) return s;
    return NULL;
}

int main(void) {
    char w[101], c;
    scanf("%100s %c", w, &c);
    char *p = findChar(w, c);
    if (p == NULL) printf("not found\n");
    else printf("%s %d\n", p, (int)(p - w));
    return 0;
}
